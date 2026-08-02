Perfect. If I were designing this from scratch as a product instead of "just another calculator," this is the direction I'd take.

---

# SolarScope (working name)

> Estimate your annual solar production from just a few days of real data.

The key philosophy is **confidence over false precision**. Most solar calculators ask for panel count, roof angle, azimuth, inverter efficiency, etc. This one asks for **what your system actually produced**, then uses weather data to infer the rest.

---

# Overall Layout

```
┌──────────────────────────────────────────────┐
│ SolarScope                         Settings  │
├──────────────────────────────────────────────┤
│                                              │
│  Input                 Results               │
│                                              │
│  [ Location ]         Annual Production      │
│  [ Price ]            Annual Savings         │
│  [ Production ]       Estimated System Size  │
│                       Confidence             │
│                                              │
├──────────────────────────────────────────────┤
│                                              │
│ Monthly Production Chart                     │
│                                              │
├──────────────────────────────────────────────┤
│                                              │
│ Weather Analysis                             │
│                                              │
├──────────────────────────────────────────────┤
│                                              │
│ Insights                                     │
│                                              │
└──────────────────────────────────────────────┘
```

No sidebars.

No floating windows.

Just stacked sections.

---

# Color Palette

Background

```
#0B0F14
```

Surface

```
#121821
```

Raised Card

```
#171F2B
```

Border

```
#263140
```

Primary

```
#5EA2FF
```

Hover

```
#7BB5FF
```

Success

```
#3FB950
```

Warning

```
#E3B341
```

Error

```
#F85149
```

Text

```
#F4F7FA
```

Muted

```
#8B949E
```

Very similar to GitHub Dark mixed with Linear.

---

# Typography

Inter

```
13px
```

Small labels

```
15px
```

Body

```
18px
```

Section headers

```
40px
```

Main metric

Never huge.

---

# Spacing

Everything uses an 8px grid.

```
8
16
24
32
48
64
```

Nothing random.

---

# Hero

```
SolarScope

Estimate annual solar production from
a few days of measured energy.

──────────────────────────

[ Use my location ]

or

[ Search city ]
```

Minimal.

---

# Input Section

```
Location
──────────────────

Munich, Germany

✓ Detected automatically

[ Change ]

----------------------------

Electricity Price

0.32

EUR ▼
```

---

# Production Table

```
Recent Production

Date           kWh

Jul 21         22.4

Jul 22         21.9

Jul 23         23.1

Jul 24         20.7

+ Add Day
```

Rows animate when added.

---

# Calculate Button

Large.

Centered.

```
Estimate Annual Production
```

Blue.

Nothing fancy.

---

# Results

Four cards.

```
┌────────────┐
│ 8,214      │
│ kWh/year   │
└────────────┘

┌────────────┐
│ €2,130     │
│ saved/year │
└────────────┘

┌────────────┐
│ 8.3        │
│ kWp        │
└────────────┘

┌────────────┐
│ 84%        │
│ confidence │
└────────────┘
```

---

# Confidence Card

Instead of only

```
84%
```

Show

```
Confidence

High

████████░░

Based on:

✓ 14 measured days

✓ Weather correction

✓ Seasonal adjustment
```

---

# Weather Analysis

This is something most calculators don't have.

```
Weather During Measurements

Cloudiness

72%

Historical Average

61%

Your measurements were taken
during cloudier-than-average days.

The annual estimate has therefore
been adjusted upward by 8%.
```

Makes the estimate understandable.

---

# Monthly Production Chart

```
Jan ███

Feb ████

Mar ██████

Apr ███████

May █████████

Jun ██████████

Jul ███████████

Aug █████████

...
```

Smooth line chart.

---

# Savings Chart

Monthly savings.

```
€80

€120

€190

...
```

---

# System Size

Instead of only

```
8.2 kWp
```

Show

```
Estimated System

8.2 kWp

Typical annual output

≈ 8,000–8,500 kWh

Based on your measured production
and local solar irradiation.
```

---

# Insights

Auto-generated.

```
Insights

• Your measurements were taken during
  cloudier weather than average.

• An additional week of measurements
  would increase confidence by roughly
  12%.

• Your system appears to be operating
  normally for your location.

• Current electricity prices suggest
  annual savings of €2,130.
```

---

# Microinteractions

Everything subtle.

Cards

```
transform: translateY(-2px)
```

on hover.

Buttons

150ms ease.

Rows

Fade in.

Charts

Draw animation.

Numbers

Count up.

No bouncing.

No glowing.

---

# Mobile

Cards become

```
Card

Card

Card

Card
```

Charts

100% width.

Table scrolls horizontally.

---

# PWA

Splash screen.

Dark status bar.

Offline support.

Install prompt.

Works without internet once weather data has been cached.

---

# Accessibility

Every control labeled.

Keyboard navigation.

Visible focus ring.

High contrast.

Reduced motion support.

---

# Nice Extras

### Production Calendar

Like GitHub contributions.

```
███ ██

██████

██ ██
```

Daily production heatmap.

---

### Export

```
PDF

CSV

JSON
```

---

### Share

```
Copy link
```

Stores current values in URL parameters.

---

### Theme

Eventually

```
Dark

Light

System
```

---

# Future Features

* Inverter integrations (SolarEdge, Enphase, Fronius, SMA)
* Roof orientation and tilt adjustments
* Battery storage modeling
* Feed-in tariff and self-consumption analysis
* Multi-array support
* Historical estimate comparisons
* Monthly utility bill offset estimates
* Carbon savings based on regional grid intensity

## A couple of additions I'd make

Two features I think would really elevate the app:

### 1. Estimate Timeline

Instead of immediately showing only the final annual figure, visualize the calculation pipeline:

```
Measured
94.2 kWh

↓

Weather correction
+7%

↓

Seasonal normalization
×17.8

↓

Estimated annual production
8,214 kWh
```

This makes the result feel transparent rather than "magic."

### 2. Confidence Breakdown

Replace a single percentage with a breakdown showing why the estimate has that confidence:

```
Confidence: 84%

████████░░

Measurement length      +32%
Weather normalization   +24%
Seasonal coverage       +18%
Data consistency        +10%
```

That transparency helps users understand what would improve the estimate and builds trust in the result. I think these two additions would make the app feel more like a professional engineering tool than a basic online calculator.
