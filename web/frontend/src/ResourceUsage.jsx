
import { useEffect, useState } from "react";
import {
  Droplets,
  FlaskConical,
  Sprout,
  Plus,
  RefreshCw,
  Clock3,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

function number(value, decimals = 0) {
  return Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function percentage(actual, required) {
  if (!Number(required)) return 0;
  return (Number(actual || 0) / Number(required)) * 100;
}

function ProgressBar({ value, tone }) {
  return (
    <div style={styles.progressTrack}>
      <div
        style={{
          ...styles.progressFill,
          width: `${Math.min(value, 100)}%`,
          background: tone,
        }}
      />
    </div>
  );
}

function ResourceUsage() {
  const [crops, setCrops] = useState([]);
  const [history, setHistory] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState("");
  const [water, setWater] = useState("");
  const [fertilizer, setFertilizer] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/resource-usage`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load resource records.");
      }

      setCrops(result.crops || []);
      setHistory(result.history || []);

      if (
        result.crops?.length &&
        !result.crops.some(
          (crop) => String(crop.crop_id) === String(selectedCrop)
        )
      ) {
        setSelectedCrop(String(result.crops[0].crop_id));
      } else if (!selectedCrop && result.crops?.length) {
        setSelectedCrop(String(result.crops[0].crop_id));
      }
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const activeCrop = crops.find(
    (crop) => String(crop.crop_id) === String(selectedCrop)
  );

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setMessage("");

    const waterValue = water.trim() === "" ? 0 : Number(water);
    const fertilizerValue =
      fertilizer.trim() === "" ? 0 : Number(fertilizer);

    if (!selectedCrop) {
      setError("Select a crop before recording resource usage.");
      return;
    }

    if (
      !Number.isFinite(waterValue) ||
      !Number.isFinite(fertilizerValue) ||
      waterValue < 0 ||
      fertilizerValue < 0 ||
      (waterValue === 0 && fertilizerValue === 0)
    ) {
      setError("Enter a positive water or fertilizer quantity. Values cannot be negative.");
      return;
    }

    setSaving(true);

    try {
      const response = await fetch(`${API_URL}/resource-usage`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          crop_id: Number(selectedCrop),
          water_used: waterValue,
          fertilizer_used: fertilizerValue,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not save resource usage.");
      }

      setMessage(result.message);
      setWater("");
      setFertilizer("");
      await loadData();
    } catch (err) {
      setError(err.message || "Could not save resource usage.");
    } finally {
      setSaving(false);
    }
  }

  const totalWater = crops.reduce(
    (sum, crop) => sum + Number(crop.actual_water_used || 0),
    0
  );

  const totalFertilizer = crops.reduce(
    (sum, crop) => sum + Number(crop.actual_fertilizer_used || 0),
    0
  );

  const totalRequiredWater = crops.reduce(
    (sum, crop) => sum + Number(crop.required_water || 0),
    0
  );

  const totalRequiredFertilizer = crops.reduce(
    (sum, crop) => sum + Number(crop.required_fertilizer || 0),
    0
  );

  if (loading) {
    return (
      <div style={styles.loading}>
        <Sprout size={30} />
        <h2>Loading resource records</h2>
        <p>Connecting to the agriculture database...</p>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <section style={styles.header}>
        <div>
          <div style={styles.eyebrow}>RESOURCE MANAGEMENT</div>
          <h1 style={styles.title}>Resource usage</h1>
          <p style={styles.subtitle}>
            Record irrigation and fertilizer consumption, and monitor
            actual usage against crop requirements.
          </p>
        </div>

        <button style={styles.refreshButton} onClick={loadData}>
          <RefreshCw size={16} />
          Refresh records
        </button>
      </section>

      {error && (
        <div style={styles.errorBanner}>
          <AlertCircle size={17} />
          {error}
        </div>
      )}

      {message && (
        <div style={styles.successBanner}>
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      <section style={styles.metricGrid}>
        <article style={styles.metricCard}>
          <div style={styles.metricTop}>
            <span style={styles.metricLabel}>Water recorded</span>
            <div style={{ ...styles.metricIcon, background: "#e7f0f3", color: "#527f91" }}>
              <Droplets size={20} />
            </div>
          </div>
          <div style={styles.metricValue}>
            {number(totalWater / 1000000, 2)}
            <span style={styles.metricUnit}>M L</span>
          </div>
          <div style={styles.metricNote}>
            {number(totalRequiredWater / 1000000, 2)}M L estimated requirement
          </div>
        </article>

        <article style={styles.metricCard}>
          <div style={styles.metricTop}>
            <span style={styles.metricLabel}>Fertilizer recorded</span>
            <div style={{ ...styles.metricIcon, background: "#f3eddf", color: "#9b8150" }}>
              <FlaskConical size={20} />
            </div>
          </div>
          <div style={styles.metricValue}>
            {number(totalFertilizer)}
            <span style={styles.metricUnit}>kg</span>
          </div>
          <div style={styles.metricNote}>
            {number(totalRequiredFertilizer)} kg estimated requirement
          </div>
        </article>

        <article style={styles.metricCard}>
          <div style={styles.metricTop}>
            <span style={styles.metricLabel}>Registered crops</span>
            <div style={{ ...styles.metricIcon, background: "#e9efe8", color: "#56765c" }}>
              <Sprout size={20} />
            </div>
          </div>
          <div style={styles.metricValue}>{number(crops.length)}</div>
          <div style={styles.metricNote}>Available for resource tracking</div>
        </article>
      </section>

      <section style={styles.mainGrid}>
        <article style={styles.panel}>
          <div style={styles.panelKicker}>NEW ENTRY</div>
          <h2 style={styles.panelTitle}>Record resource consumption</h2>
          <p style={styles.panelDescription}>
            Enter the additional quantity used for a crop. These values
            will be added to its existing cumulative usage.
          </p>

          <form onSubmit={handleSubmit}>
            <label style={styles.label}>Select crop</label>
            <select
              style={styles.input}
              value={selectedCrop}
              onChange={(event) => setSelectedCrop(event.target.value)}
              required
            >
              <option value="">Choose a crop</option>
              {crops.map((crop) => (
                <option key={crop.crop_id} value={crop.crop_id}>
                  {crop.crop_name} · {crop.farm_name} · {crop.season_type || "Season"} {crop.year || ""}
                </option>
              ))}
            </select>

            {activeCrop && (
              <div style={styles.selectedInfo}>
                <span>{activeCrop.farm_name}</span>
                <span>
                  {activeCrop.season_type} {activeCrop.year}
                </span>
                <span>{number(activeCrop.cultivated_area, 1)} acres</span>
              </div>
            )}

            <label style={styles.label}>
              <Droplets size={15} />
              Additional water used (litres)
            </label>
            <input
              style={styles.input}
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 250000"
              value={water}
              onChange={(event) => setWater(event.target.value)}
            />

            <label style={styles.label}>
              <FlaskConical size={15} />
              Additional fertilizer used (kg)
            </label>
            <input
              style={styles.input}
              type="number"
              min="0"
              step="any"
              placeholder="e.g. 25"
              value={fertilizer}
              onChange={(event) => setFertilizer(event.target.value)}
            />

            <button
              type="submit"
              style={{
                ...styles.submitButton,
                opacity: saving || !crops.length ? 0.65 : 1,
              }}
              disabled={saving || !crops.length}
            >
              <Plus size={17} />
              {saving ? "Saving entry..." : "Save resource entry"}
            </button>
          </form>

          <p style={styles.formFootnote}>
            Enter either or both quantities. Leave an unused resource field
            blank or enter 0.
          </p>
        </article>

        <article style={styles.panel}>
          <div style={styles.panelKicker}>CROP-WISE MONITORING</div>
          <h2 style={styles.panelTitle}>Consumption against requirement</h2>
          <p style={styles.panelDescription}>
            Cumulative recorded usage compared with estimated crop requirements.
          </p>

          {crops.length === 0 ? (
            <p style={styles.empty}>Add a crop to begin resource tracking.</p>
          ) : (
            <div style={styles.cropList}>
              {crops.map((crop) => {
                const waterPercent = percentage(
                  crop.actual_water_used,
                  crop.required_water
                );
                const fertilizerPercent = percentage(
                  crop.actual_fertilizer_used,
                  crop.required_fertilizer
                );

                return (
                  <div key={crop.crop_id} style={styles.cropEntry}>
                    <div style={styles.cropHeading}>
                      <div>
                        <strong style={styles.cropName}>{crop.crop_name}</strong>
                        <div style={styles.cropMeta}>
                          {crop.farm_name} · {crop.season_type} {crop.year}
                        </div>
                      </div>
                      <span style={styles.cropArea}>
                        {number(crop.cultivated_area, 1)} ac
                      </span>
                    </div>

                    <div style={styles.resourceLine}>
                      <div style={styles.resourceLineTop}>
                        <span><Droplets size={14} /> Water</span>
                        <strong>{number(waterPercent, 1)}%</strong>
                      </div>
                      <ProgressBar value={waterPercent} tone="#789ba5" />
                      <div style={styles.resourceNumbers}>
                        <span>{number(crop.actual_water_used)} L used</span>
                        <span>{number(crop.required_water)} L required</span>
                      </div>
                    </div>

                    <div style={styles.resourceLine}>
                      <div style={styles.resourceLineTop}>
                        <span><FlaskConical size={14} /> Fertilizer</span>
                        <strong>{number(fertilizerPercent, 1)}%</strong>
                      </div>
                      <ProgressBar value={fertilizerPercent} tone="#b69a64" />
                      <div style={styles.resourceNumbers}>
                        <span>{number(crop.actual_fertilizer_used)} kg used</span>
                        <span>{number(crop.required_fertilizer)} kg required</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </article>
      </section>

      <section style={styles.panel}>
        <div style={styles.historyHeading}>
          <div>
            <div style={styles.panelKicker}>RECENT ACTIVITY</div>
            <h2 style={styles.panelTitle}>Resource usage history</h2>
            <p style={styles.panelDescription}>
              The latest 50 saved resource entries.
            </p>
          </div>
          <Clock3 size={20} color="#71877a" />
        </div>

        {history.length === 0 ? (
          <p style={styles.empty}>No resource entries have been recorded yet.</p>
        ) : (
          <div style={styles.tableWrap}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>CROP</th>
                  <th style={styles.th}>FARM</th>
                  <th style={styles.th}>WATER ADDED</th>
                  <th style={styles.th}>FERTILIZER ADDED</th>
                  <th style={styles.th}>RECORDED AT</th>
                </tr>
              </thead>
              <tbody>
                {history.map((entry) => (
                  <tr key={entry.usage_id}>
                    <td style={styles.td}><strong>{entry.crop_name}</strong></td>
                    <td style={styles.td}>{entry.farm_name}</td>
                    <td style={styles.td}>{number(entry.water_used)} L</td>
                    <td style={styles.td}>{number(entry.fertilizer_used)} kg</td>
                    <td style={styles.td}>
                      {new Date(`${entry.recorded_at.replace(" ", "T")}Z`).toLocaleString("en-IN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  page: { display: "flex", flexDirection: "column", gap: 22, color: "#263c32" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 18, flexWrap: "wrap", marginBottom: 4 },
  eyebrow: { fontSize: 10, letterSpacing: 2, fontWeight: 700, color: "#879486", marginBottom: 10 },
  title: { fontFamily: "Georgia, serif", fontSize: 34, fontWeight: 400, margin: "0 0 8px", color: "#203a30" },
  subtitle: { fontSize: 13, color: "#7a887e", lineHeight: 1.7, maxWidth: 610, margin: 0 },
  refreshButton: { display: "flex", alignItems: "center", gap: 8, padding: "11px 15px", border: "1px solid #dce3da", borderRadius: 8, background: "#fffefa", color: "#425b4c", fontSize: 12, cursor: "pointer" },
  metricGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14 },
  metricCard: { background: "#fffefa", border: "1px solid #e8e8df", borderRadius: 10, padding: "19px 20px" },
  metricTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  metricLabel: { fontSize: 12, color: "#78867b" },
  metricIcon: { width: 37, height: 37, borderRadius: 9, display: "grid", placeItems: "center" },
  metricValue: { fontFamily: "Georgia, serif", fontSize: 30, color: "#294438", marginTop: 14 },
  metricUnit: { fontFamily: "Arial, sans-serif", fontSize: 12, color: "#879187", marginLeft: 7 },
  metricNote: { fontSize: 11, color: "#929b91", marginTop: 5 },
  mainGrid: { display: "grid", gridTemplateColumns: "minmax(280px, 0.85fr) minmax(340px, 1.4fr)", gap: 17, alignItems: "start" },
  panel: { background: "#fffefa", border: "1px solid #e8e8df", borderRadius: 10, padding: 21, minWidth: 0 },
  panelKicker: { fontSize: 9, letterSpacing: 1.7, fontWeight: 700, color: "#899486", marginBottom: 8 },
  panelTitle: { fontFamily: "Georgia, serif", fontSize: 21, fontWeight: 400, color: "#2d4538", margin: "0 0 7px" },
  panelDescription: { fontSize: 11, lineHeight: 1.65, color: "#899389", margin: "0 0 19px" },
  label: { display: "flex", alignItems: "center", gap: 7, fontSize: 11, fontWeight: 600, color: "#526658", margin: "15px 0 7px" },
  input: { display: "block", width: "100%", boxSizing: "border-box", padding: "11px 12px", border: "1px solid #dfe4da", borderRadius: 7, background: "#fff", color: "#33483b", fontSize: 12, outlineColor: "#829c83" },
  selectedInfo: { display: "flex", flexWrap: "wrap", gap: 7, marginTop: 9 },
  submitButton: { width: "100%", marginTop: 20, border: 0, borderRadius: 7, padding: "12px 14px", display: "flex", justifyContent: "center", alignItems: "center", gap: 8, background: "#24483a", color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer" },
  formFootnote: { fontSize: 10, lineHeight: 1.6, color: "#929b91", margin: "12px 0 0" },
  cropList: { display: "flex", flexDirection: "column", gap: 18 },
  cropEntry: { borderBottom: "1px solid #edf0e9", paddingBottom: 16 },
  cropHeading: { display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, marginBottom: 14 },
  cropName: { fontSize: 13, color: "#334b3d" },
  cropMeta: { fontSize: 10, color: "#929b91", marginTop: 4 },
  cropArea: { fontSize: 10, color: "#829084", background: "#f1f3ec", padding: "5px 8px", borderRadius: 20 },
  resourceLine: { marginTop: 12 },
  resourceLineTop: { display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 11, color: "#718075", marginBottom: 7 },
  progressTrack: { height: 7, background: "#edf0e9", borderRadius: 10, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 10, transition: "width 0.3s ease" },
  resourceNumbers: { display: "flex", justifyContent: "space-between", gap: 8, fontSize: 9, color: "#929b91", marginTop: 6 },
  historyHeading: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  tableWrap: { width: "100%", overflowX: "auto" },
  table: { width: "100%", borderCollapse: "collapse", textAlign: "left", whiteSpace: "nowrap" },
  th: { fontSize: 9, letterSpacing: 1, color: "#8b968a", fontWeight: 700, padding: "12px 10px", borderBottom: "1px solid #e9ece4" },
  td: { fontSize: 11, color: "#607166", padding: "13px 10px", borderBottom: "1px solid #eff0ea" },
  empty: { fontSize: 12, color: "#8b968a", padding: "15px 0" },
  errorBanner: { display: "flex", alignItems: "center", gap: 9, padding: "12px 14px", background: "#f9ece8", color: "#984d3e", borderRadius: 7, fontSize: 12 },
  successBanner: { display: "flex", alignItems: "center", gap: 9, padding: "12px 14px", background: "#eaf2e9", color: "#456b4d", borderRadius: 7, fontSize: 12 },
  loading: { minHeight: "45vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", color: "#557263" },
};

export default ResourceUsage;
