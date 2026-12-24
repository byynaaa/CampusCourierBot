
# =====================================
# CAMPUS DELIVERY BOT
# FUZZY LOGIC TESTING
# =====================================

from algorithms.fuzzy import fuzzy_priority


# =====================================
# TEST CASES
# =====================================

test_cases = [
    {
        "name": "Kedua input bernilai minimum",
        "urgency": 0,
        "congestion": 0
    },
    {
        "name": "Urgensi rendah, kepadatan tinggi",
        "urgency": 0,
        "congestion": 100
    },
    {
        "name": "Urgensi tinggi, kepadatan rendah",
        "urgency": 100,
        "congestion": 0
    },
    {
        "name": "Kedua input bernilai maksimum",
        "urgency": 100,
        "congestion": 100
    },
    {
        "name": "Kedua input bernilai tengah",
        "urgency": 50,
        "congestion": 50
    }
]


# =====================================
# RUN FUZZY TESTING
# =====================================

print("=" * 55)
print("          CAMPUS DELIVERY BOT")
print("          FUZZY LOGIC TESTING")
print("=" * 55)

for index, case in enumerate(test_cases, start=1):

    urgency = case["urgency"]
    congestion = case["congestion"]

    priority = fuzzy_priority(urgency, congestion)

    print(f"\nPengujian {index}")
    print(f"Skenario          : {case['name']}")
    print(f"Urgensi Paket     : {urgency}")
    print(f"Kepadatan Area    : {congestion}")
    print(f"Prioritas Kirim   : {priority:.2f}")

    print("-" * 55)

print("\nSeluruh pengujian fuzzy selesai")
