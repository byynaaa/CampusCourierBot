
# =====================================
# CAMPUS DELIVERY BOT
# FUZZY MEMBERSHIP GRAPH
# =====================================

import matplotlib.pyplot as plt

from algorithms.fuzzy import (
    membership_low,
    membership_medium,
    membership_high
)


# Rentang nilai input dan output
values = range(101)

# Menghitung derajat keanggotaan
low = [membership_low(x) for x in values]
medium = [membership_medium(x) for x in values]
high = [membership_high(x) for x in values]


# =====================================
# CREATE THREE GRAPHS
# =====================================

fig, axes = plt.subplots(1, 3, figsize=(15, 5))

variables = [
    ("Package Urgency", "Urgency Value"),
    ("Area Congestion", "Congestion Value"),
    ("Delivery Priority", "Priority Value")
]

for ax, (title, xlabel) in zip(axes, variables):

    ax.plot(values, low, label="Low")
    ax.plot(values, medium, label="Medium")
    ax.plot(values, high, label="High")

    ax.set_title(title, fontweight="bold")
    ax.set_xlabel(xlabel)
    ax.set_ylabel("Membership Degree")

    ax.set_xlim(0, 100)
    ax.set_ylim(0, 1.05)

    ax.set_xticks(range(0, 101, 10))
    ax.set_yticks([
        0, 0.2, 0.4, 0.6, 0.8, 1
    ])

    ax.grid(True, alpha=0.3)
    ax.legend()


# =====================================
# SAVE GRAPH
# =====================================

fig.suptitle(
    "Campus Delivery Bot - Fuzzy Membership Functions",
    fontsize=14,
    fontweight="bold"
)

plt.tight_layout()

plt.savefig(
    "membership_graph.png",
    dpi=300,
    bbox_inches="tight"
)

plt.show()
