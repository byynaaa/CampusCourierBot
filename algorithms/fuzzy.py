
# =====================================
# CAMPUS DELIVERY BOT
# FUZZY LOGIC
# =====================================

# Input:
# 1. Urgensi paket
# 2. Kepadatan area
#
# Output:
# Prioritas pengiriman


# =====================================
# MEMBERSHIP FUNCTIONS
# =====================================

def membership_low(value):
    if value <= 0:
        return 1
    elif value >= 50:
        return 0

    return (50 - value) / 50


def membership_medium(value):
    if value <= 0 or value >= 100:
        return 0
    elif value <= 50:
        return value / 50

    return (100 - value) / 50


def membership_high(value):
    if value <= 50:
        return 0
    elif value >= 100:
        return 1

    return (value - 50) / 50


# =====================================
# FUZZY PRIORITY CALCULATION
# =====================================

def fuzzy_priority(urgency, congestion):

    # Pastikan nilai input berada di antara 0-100
    if not 0 <= urgency <= 100:
        raise ValueError("Urgensi harus berada pada rentang 0-100")

    if not 0 <= congestion <= 100:
        raise ValueError("Kepadatan harus berada pada rentang 0-100")

    # Derajat keanggotaan urgensi
    urgency_levels = {
        "rendah": membership_low(urgency),
        "sedang": membership_medium(urgency),
        "tinggi": membership_high(urgency)
    }

    # Derajat keanggotaan kepadatan
    congestion_levels = {
        "rendah": membership_low(congestion),
        "sedang": membership_medium(congestion),
        "tinggi": membership_high(congestion)
    }

    # =================================
    # FUZZY RULES (9 RULES)
    # =================================

    rules = {
        ("tinggi", "rendah"): "tinggi",
        ("tinggi", "sedang"): "tinggi",
        ("tinggi", "tinggi"): "sedang",

        ("sedang", "rendah"): "tinggi",
        ("sedang", "sedang"): "sedang",
        ("sedang", "tinggi"): "rendah",

        ("rendah", "rendah"): "sedang",
        ("rendah", "sedang"): "rendah",
        ("rendah", "tinggi"): "rendah"
    }

    # =================================
    # RULE INFERENCE
    # =================================

    output_levels = {
        "rendah": 0,
        "sedang": 0,
        "tinggi": 0
    }

    for (urgency_name, congestion_name), result in rules.items():

        strength = min(
            urgency_levels[urgency_name],
            congestion_levels[congestion_name]
        )

        output_levels[result] = max(
            output_levels[result],
            strength
        )

    # =================================
    # DEFUZZIFICATION
    # Centroid Method
    # =================================

    numerator = 0
    denominator = 0

    for value in range(101):

        low = membership_low(value)
        medium = membership_medium(value)
        high = membership_high(value)

        output_membership = max(
            min(output_levels["rendah"], low),
            min(output_levels["sedang"], medium),
            min(output_levels["tinggi"], high)
        )

        numerator += value * output_membership
        denominator += output_membership

    if denominator == 0:
        return 0

    return numerator / denominator
