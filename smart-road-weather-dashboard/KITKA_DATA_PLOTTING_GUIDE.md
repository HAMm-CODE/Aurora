# KITKA Sensor Data Plotting Guide

## Answer to Your Question

**Is the data frontend-ready for plotting friction against time?**

**Answer: Almost!** The backend data structure is well-formed, but it needs a **transformation step** in the frontend to match the chart library's expected format.

## Current Data Structure

Your backend API (`/api/analytics/stations/{stationId}/kitka`) returns:
```json
{
  "stationId": "1002",
  "kitkaSensors": [
    {
      "sensorId": "176",
      "name": "KITKA1",
      "shortName": "Kitka1",
      "history": [
        {
          "time": "2025-11-29T12:43:17Z",
          "value": 0.73
        },
        ...
      ]
    }
  ]
}
```

## What's Needed for Plotting

The Recharts library expects data in this format:
```typescript
{
  timeLabel: "12:43",  // Formatted time string
  friction: 0.73       // Friction value
}
```

## Where to Implement: Frontend ✅

**Recommendation: Transform in the frontend**

**Why frontend?**
1. ✅ Backend already provides clean, structured data
2. ✅ Frontend needs to format data for specific chart library (Recharts)
3. ✅ Different charts might need different formats
4. ✅ Keeps backend API generic and reusable
5. ✅ Frontend already has transformation logic for other data

## Implementation

I've added the following to your codebase:

### 1. TypeScript Types (`types/AnalyticsAndTrends.ts`)
- Added `KitkaSensorResponse`, `KitkaSensorData`, and `KitkaHistoryEntry` interfaces
- Extended `FrictionPoint` to support single station plotting with `friction` field

### 2. Transformation Function (`views/AnalyticsandTrends.tsx`)
- `transformKitkaDataToChartFormat()` - Converts backend response to chart-ready format
- `fetchKitkaSensorData()` - Fetches KITKA data from your backend API

## Usage Example

```typescript
// Fetch KITKA data for a station
const kitkaData = await fetchKitkaSensorData("1002");

if (kitkaData) {
  // Transform to chart format
  const chartData = transformKitkaDataToChartFormat(kitkaData, 0);
  
  // Use in your chart
  setFrictionData(chartData);
}
```

## Integration Options

### Option 1: Replace Estimated Friction with Real Data
Replace the weather-based friction estimation with actual KITKA sensor data when a station is selected.

### Option 2: Show Both (Estimated vs Real)
Display both estimated friction (from weather) and real friction (from KITKA sensors) on the same chart for comparison.

### Option 3: Add New Chart Section
Create a dedicated section for "Real Friction Data" that shows KITKA sensor readings when available.

## Next Steps

1. **Choose integration approach** (Option 1, 2, or 3 above)
2. **Add state management** for KITKA data in your component
3. **Update useEffect** to fetch KITKA data when a station is selected
4. **Update chart** to use real friction data instead of (or alongside) estimated data

## Notes

- The backend data structure is **perfect** - no changes needed there
- The transformation is **simple** - just timestamp formatting and value extraction
- The implementation is **ready to use** - functions are already added to your codebase




