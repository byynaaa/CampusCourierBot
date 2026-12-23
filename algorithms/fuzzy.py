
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


def fuzzy_priority(interest, crowd):
    # Derajat keanggotaan input minat
    interest_levels = {
        "rendah": membership_low(interest),
        "sedang": membership_medium(interest),
        "tinggi": membership_high(interest)
    }

    # Derajat keanggotaan input keramaian
    crowd_levels = {
        "rendah": membership_low(crowd),
        "sedang": membership_medium(crowd),
        "tinggi": membership_high(crowd)
    }

    # Sembilan aturan fuzzy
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

    # Menghitung hasil inferensi fuzzy
    output_levels = {
        "rendah": 0,
        "sedang": 0,
        "tinggi": 0
    }

    for (interest_name, crowd_name), result in rules.items():
        strength = min(
            interest_levels[interest_name],
            crowd_levels[crowd_name]
        )

        output_levels[result] = max(
            output_levels[result],
            strength
        )

    # Defuzzifikasi menggunakan metode centroid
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
