
from algorithms.fuzzy import fuzzy_priority

test_cases = [
    (0, 0),
    (0, 100),
    (100, 0),
    (100, 100),
    (50, 50)
]

print("=" * 45)
print("       PENGUJIAN FUZZY LOGIC")
print("=" * 45)

for index, (interest, crowd) in enumerate(test_cases, start=1):
    priority = fuzzy_priority(interest, crowd)

    print(f"\nPengujian {index}")
    print(f"Minat pengunjung : {interest}")
    print(f"Tingkat keramaian: {crowd}")
    print(f"Prioritas        : {priority:.2f}")
