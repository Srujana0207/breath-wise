
import os
from datetime import datetime, timezone
from typing import Optional

import httpx
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel


# ==================================================
# CONFIGURATION
# ==================================================

load_dotenv()

OPENAQ_API_KEY = os.getenv("OPENAQ_API_KEY")
OPENAQ_BASE_URL = "https://api.openaq.org/v3"

FRESHNESS_LIMIT_MINUTES = 180

app = FastAPI(
    title="BreatheWise API",
    description="Air quality and pollution intelligence backend",
    version="1.1.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==================================================
# RESPONSE MODELS
# ==================================================

class AirQualityResponse(BaseModel):
    city: str
    state: str
    aqi: Optional[int] = None
    category: Optional[str] = None
    pm25: Optional[float] = None
    pm10: Optional[float] = None
    station: Optional[str] = None
    source: str
    observed_at: Optional[datetime] = None
    data_status: str


# ==================================================
# HELPER FUNCTIONS
# ==================================================

def get_openaq_headers():
    if not OPENAQ_API_KEY:
        raise HTTPException(
            status_code=500,
            detail="OpenAQ API key is not configured"
        )

    return {
        "X-API-Key": OPENAQ_API_KEY
    }


def calculate_freshness(observed_at: Optional[str]):
    """
    Classify a measurement using its observation timestamp.

    Freshness threshold is an application policy,
    not an official CPCB standard.
    """

    if not observed_at:
        return None, "unknown"

    try:
        timestamp = datetime.fromisoformat(
            observed_at.replace("Z", "+00:00")
        )

        if timestamp.tzinfo is None:
            timestamp = timestamp.replace(tzinfo=timezone.utc)

        age_minutes = (
            datetime.now(timezone.utc) - timestamp
        ).total_seconds() / 60

        if age_minutes < -5:
            return round(age_minutes, 2), "unknown"

        if age_minutes <= FRESHNESS_LIMIT_MINUTES:
            return round(max(age_minutes, 0), 2), "fresh"

        return round(age_minutes, 2), "stale"

    except (ValueError, TypeError):
        return None, "unknown"


def extract_sensor_metadata(location):
    """
    Build a lookup using sensor IDs from station metadata.
    """

    sensor_lookup = {}

    for sensor in location.get("sensors", []):
        parameter = sensor.get("parameter") or {}

        sensor_id = sensor.get("id")

        if sensor_id is None:
            continue

        sensor_lookup[sensor_id] = {
            "pollutant": parameter.get("name"),
            "display_name": parameter.get("displayName"),
            "unit": parameter.get("units")
        }

    return sensor_lookup


def extract_measurement_datetime(item):
    """
    OpenAQ latest endpoint uses:
        datetime.utc
        datetime.local

    Historical measurement endpoint uses:
        period.datetimeFrom.utc
        period.datetimeFrom.local

    Support both structures.
    """

    datetime_info = item.get("datetime") or {}

    if not datetime_info:
        period = item.get("period") or {}
        datetime_info = period.get("datetimeFrom") or {}

    return (
        datetime_info.get("utc"),
        datetime_info.get("local")
    )


def get_sensor_id(item):
    """
    Handle the sensor ID field returned by OpenAQ.
    """

    return (
        item.get("sensorsId")
        or item.get("sensorId")
    )


def classify_measurement(item, sensor_lookup):
    sensor_id = get_sensor_id(item)

    metadata = sensor_lookup.get(sensor_id, {})

    observed_at, local_time = extract_measurement_datetime(item)

    age_minutes, freshness = calculate_freshness(observed_at)

    return {
        "sensor_id": sensor_id,
        "pollutant": metadata.get("pollutant"),
        "display_name": metadata.get("display_name"),
        "value": item.get("value"),
        "unit": metadata.get("unit"),
        "observed_at": observed_at,
        "local_time": local_time,
        "age_minutes": age_minutes,
        "freshness": freshness
    }


async def openaq_get(client, endpoint, params=None):
    """
    Shared OpenAQ request handler.
    """

    response = await client.get(
        f"{OPENAQ_BASE_URL}{endpoint}",
        headers=get_openaq_headers(),
        params=params
    )

    response.raise_for_status()

    return response.json()


def handle_openaq_error(exc):
    if exc.response.status_code == 404:
        raise HTTPException(
            status_code=404,
            detail="Requested OpenAQ resource was not found"
        )

    if exc.response.status_code == 429:
        raise HTTPException(
            status_code=503,
            detail="OpenAQ rate limit reached. Try again later."
        )

    raise HTTPException(
        status_code=502,
        detail=f"OpenAQ API returned HTTP {exc.response.status_code}"
    )


# ==================================================
# BASIC ROUTES
# ==================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to BreatheWise API",
        "version": "1.1.0"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "BreatheWise API"
    }


@app.get("/api/v1/location")
def get_location(city: str, state: str):
    return {
        "city": city,
        "state": state,
        "country": "India"
    }


# ==================================================
# DEMO AIR QUALITY ROUTE
# ==================================================

@app.get(
    "/api/v1/air-quality",
    response_model=AirQualityResponse
)
def get_air_quality(city: str, state: str):

    return AirQualityResponse(
        city=city,
        state=state,
        aqi=None,
        category=None,
        pm25=45.5,
        pm10=82.0,
        station="Demo Monitoring Station",
        source="Demo Data",
        observed_at=datetime.now(timezone.utc),
        data_status="demo"
    )


# ==================================================
# OPENAQ: NEARBY STATIONS
# ==================================================

@app.get("/api/v1/stations")
async def get_nearby_stations(
    latitude: float,
    longitude: float,
    radius: int = Query(
        default=10000,
        ge=1,
        le=25000
    )
):

    if not -90 <= latitude <= 90:
        raise HTTPException(
            status_code=400,
            detail="Invalid latitude"
        )

    if not -180 <= longitude <= 180:
        raise HTTPException(
            status_code=400,
            detail="Invalid longitude"
        )

    params = {
        "coordinates": f"{latitude},{longitude}",
        "radius": radius,
        "iso": "IN",
        "limit": 100
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:

            data = await openaq_get(
                client,
                "/locations",
                params
            )

        stations = []

        for location in data.get("results", []):

            coordinates = location.get("coordinates") or {}

            sensors = []

            for sensor in location.get("sensors", []):

                parameter = sensor.get("parameter") or {}

                sensors.append({
                    "sensor_id": sensor.get("id"),
                    "pollutant": parameter.get("name"),
                    "display_name": parameter.get("displayName"),
                    "unit": parameter.get("units")
                })

            stations.append({
                "station_id": location.get("id"),
                "station_name": location.get("name"),
                "locality": location.get("locality"),
                "latitude": coordinates.get("latitude"),
                "longitude": coordinates.get("longitude"),
                "sensors": sensors
            })

        return {
            "source": "OpenAQ",
            "total_found": data.get("meta", {}).get(
                "found",
                len(stations)
            ),
            "stations": stations
        }

    except httpx.HTTPStatusError as exc:
        handle_openaq_error(exc)

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Could not connect to OpenAQ"
        )


# ==================================================
# OPENAQ: SENSOR MEASUREMENTS
# ==================================================

@app.get(
    "/api/v1/sensors/{sensor_id}/measurements"
)
async def get_sensor_measurements(
    sensor_id: int,
    limit: int = Query(
        default=5,
        ge=1,
        le=20
    )
):

    if sensor_id <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid sensor ID"
        )

    params = {
        "limit": limit,
        "page": 1
    }

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:

            data = await openaq_get(
                client,
                f"/sensors/{sensor_id}/measurements",
                params
            )

        measurements = []

        for item in data.get("results", []):

            parameter = item.get("parameter") or {}

            observed_at, local_time = extract_measurement_datetime(
                item
            )

            age_minutes, freshness = calculate_freshness(
                observed_at
            )

            measurements.append({
                "value": item.get("value"),
                "pollutant": parameter.get("name"),
                "unit": parameter.get("units"),
                "observed_at": observed_at,
                "local_time": local_time,
                "age_minutes": age_minutes,
                "freshness": freshness
            })

        return {
            "source": "OpenAQ",
            "sensor_id": sensor_id,
            "total_found": data.get("meta", {}).get(
                "found",
                len(measurements)
            ),
            "measurements": measurements
        }

    except httpx.HTTPStatusError as exc:
        handle_openaq_error(exc)

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Could not connect to OpenAQ"
        )


# ==================================================
# OPENAQ: LATEST STATION MEASUREMENTS
# ==================================================

@app.get(
    "/api/v1/stations/{station_id}/latest"
)
async def get_latest_station_measurements(
    station_id: int
):

    if station_id <= 0:
        raise HTTPException(
            status_code=400,
            detail="Invalid station ID"
        )

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:

            # --------------------------------------
            # Fetch station metadata
            # --------------------------------------

            location_data = await openaq_get(
                client,
                f"/locations/{station_id}"
            )

            location_results = location_data.get("results", [])

            if not location_results:
                raise HTTPException(
                    status_code=404,
                    detail="Station not found"
                )

            location = location_results[0]

            sensor_lookup = extract_sensor_metadata(location)

            # --------------------------------------
            # Fetch latest station measurements
            # --------------------------------------

            latest_data = await openaq_get(
                client,
                f"/locations/{station_id}/latest",
                {
                    "limit": 100,
                    "page": 1
                }
            )

        measurements = []

        for item in latest_data.get("results", []):

            measurement = classify_measurement(
                item,
                sensor_lookup
            )

            measurements.append(measurement)

        # Separate records by freshness. Keep stale records for
        # transparency, but make it easy for the frontend to use
        # fresh readings only for current conditions.
        fresh_measurements = [
            item for item in measurements
            if item["freshness"] == "fresh"
        ]

        stale_measurements = [
            item for item in measurements
            if item["freshness"] == "stale"
        ]

        unknown_measurements = [
            item for item in measurements
            if item["freshness"] == "unknown"
        ]

        # Group all records by pollutant without averaging sensors.
        pollutant_groups = {}

        for measurement in measurements:
            pollutant = measurement.get("pollutant")

            if pollutant:
                pollutant_groups.setdefault(pollutant, []).append(measurement)

        # Separate fresh records by pollutant for dashboard use.
        fresh_pollutant_groups = {}

        for measurement in fresh_measurements:
            pollutant = measurement.get("pollutant")

            if pollutant:
                fresh_pollutant_groups.setdefault(pollutant, []).append(measurement)

        if fresh_measurements:
            data_status = "fresh"
        elif stale_measurements:
            data_status = "stale"
        else:
            data_status = "unavailable"

        return {
            "source": "OpenAQ",
            "station_id": station_id,
            "station_name": location.get("name"),
            "checked_at": datetime.now(timezone.utc).isoformat(),
            "freshness_limit_minutes": FRESHNESS_LIMIT_MINUTES,
            "data_status": data_status,
            "total_found": latest_data.get("meta", {}).get(
                "found",
                len(measurements)
            ),
            "fresh_count": len(fresh_measurements),
            "stale_count": len(stale_measurements),
            "unknown_count": len(unknown_measurements),
            "measurements": measurements,
            "fresh_measurements": fresh_measurements,
            "stale_measurements": stale_measurements,
            "unknown_measurements": unknown_measurements,
            "pollutant_groups": pollutant_groups,
            "fresh_pollutant_groups": fresh_pollutant_groups
        }

    except HTTPException:
        raise

    except httpx.HTTPStatusError as exc:
        handle_openaq_error(exc)

    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Could not connect to OpenAQ"
        )
