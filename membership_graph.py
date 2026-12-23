
import matplotlib.pyplot as plt

from algorithms.fuzzy import (
    membership_low,
    membership_medium,
    membership_high
)

values = range(101)

low = [membership_low(x) for x in values]
medium = [membership_medium(x) for x in values]
high = [membership_high(x) for x in values]

plt.figure(figsize=(9, 5))

plt.plot(values, low, label="Rendah")
plt.plot(values, medium, label="Sedang")
plt.plot(values, high, label="Tinggi")

plt.title("Fuzzy Membership Functions")
plt.xlabel("Nilai Input")
plt.ylabel("Derajat Keanggotaan")
plt.xticks(range(0, 101, 10))
plt.yticks([0, 0.2, 0.4, 0.6, 0.8, 1])
plt.grid(True)
plt.legend()
plt.tight_layout()

plt.savefig("membership_graph.png")
plt.show()
