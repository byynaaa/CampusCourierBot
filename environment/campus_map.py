
# =====================================
# CAMPUS COURIER BOT
# LOAD ENVIRONMENT CONFIGURATION
# =====================================

import json
from pathlib import Path


# Membaca file konfigurasi
CONFIG_PATH = (
    Path(__file__).resolve().parents[1]
    / "docs"
    / "config.json"
)

with CONFIG_PATH.open("r", encoding="utf-8") as file:
    CONFIG = json.load(file)


# =====================================
# MAP CONFIGURATION
# =====================================

MAP_SIZE = CONFIG["map_size"]

START_NAME = CONFIG["start"]["name"]
START = tuple(CONFIG["start"]["position"])


# =====================================
# DELIVERY DESTINATIONS
# =====================================

DESTINATIONS = {
    item["name"]: tuple(item["position"])
    for item in CONFIG["destinations"]
}


# =====================================
# PACKAGE DATA
# =====================================

DESTINATION_DATA = {
    item["name"]: {
        **item["package"],
        "delivered": False
    }
    for item in CONFIG["destinations"]
}


# =====================================
# OBSTACLES
# =====================================

OBSTACLES = {
    tuple(position)
    for position in CONFIG["obstacles"]
}


# =====================================
# TERRAIN COST
# =====================================

TERRAIN_COSTS = CONFIG["terrain_costs"]

MEDIUM_TERRAIN = {
    tuple(position)
    for position in CONFIG["medium_terrain"]
}

HIGH_TERRAIN = {
    tuple(position)
    for position in CONFIG["high_terrain"]
}


# =====================================
# COST CALCULATION
# =====================================

def get_cell_cost(position):

    if position in OBSTACLES:
        return None

    if position in HIGH_TERRAIN:
        return TERRAIN_COSTS["tinggi"]

    if position in MEDIUM_TERRAIN:
        return TERRAIN_COSTS["sedang"]

    return TERRAIN_COSTS["rendah"]


def calculate_path_cost(path):

    if path is None:
        return 0

    total_cost = 0

    for position in path[1:]:
        total_cost += get_cell_cost(position)

    return total_cost
