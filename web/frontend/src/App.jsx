import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  Tractor,
  Sprout,
  Droplets,
  FlaskConical,
  ChartColumnIncreasing,
  CalendarDays,
  Settings,
  Search,
  Bell,
  ChevronDown,
  ArrowUpRight,
  Plus,
  MapPin,
  Leaf,
  Clock3,
  Menu,
  X,
  ChevronRight,
  Sun,
  CloudRain,
  CheckCircle2,
  Save,
  RefreshCw,
  AlertCircle,
} from "lucide-react";
import "./App.css";
import SettingsPage from "./Settings";
import FarmsPage from "./Farms";
import CropsPage from "./Crops";

const API_URL = "http://localhost:5000/api";

function getCurrentSeason() {
  const now = new Date();
  const month = now.getMonth();
  const year = now.getFullYear();

  // June to October: Kharif
  if (month >= 5 && month <= 9) {
    return {
      name: `Kharif ${year}`,
      period: "June – October",
    };
  }

  // November to March: Rabi
  if (month >= 10 || month <= 2) {
    const seasonYear = month >= 10 ? year : year - 1;

    return {
      name: `Rabi ${seasonYear}`,
      period: "November – March",
    };
  }

  // April to May: Zaid
  return {
    name: `Zaid ${year}`,
    period: "April – May",
  };
}

const navigation = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Farms", icon: Tractor },
  { label: "Crops", icon: Sprout },
  { label: "Resource usage", icon: Droplets },
  { label: "Reports", icon: ChartColumnIncreasing },
];

function formatNumber(value, decimals = 0) {
  return Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatMillions(value) {
  return (Number(value || 0) / 1000000).toFixed(1);
}

function formatPercentage(value) {
  return `${Number(value || 0).toFixed(2)}%`;
}

function getCropColor(name) {
  const crop = String(name || "").toLowerCase();

  if (crop.includes("rice")) return "gold";
  if (crop.includes("tomato")) return "terracotta";

  return "sage";
}

function getDisplayName(value) {
  return String(value || "")
    .toLowerCase()
    .replaceAll("_", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getWaterPercentage(crop) {
  if (!Number(crop.required_water)) return 0;

  return (
    (Number(crop.actual_water_used || 0) /
      Number(crop.required_water)) *
    100
  );
}

function getFertilizerPercentage(crop) {
  if (!Number(crop.required_fertilizer)) return 0;

  return (
    (Number(crop.actual_fertilizer_used || 0) /
      Number(crop.required_fertilizer)) *
    100
  );
}

function mapCropRecords(records = []) {
  return records.map((crop) => ({
    id: crop.crop_id,
    name: crop.crop_name,
    variety: crop.season_type
      ? `${getDisplayName(crop.season_type)} · ${crop.year}`
      : "Season not assigned",
    farm: crop.farm_name,
    area: `${formatNumber(crop.cultivated_area, 1)} ${
      Number(crop.cultivated_area) === 1 ? "acre" : "acres"
    }`,
    water: getWaterPercentage(crop),
    fertilizer: getFertilizerPercentage(crop),
    stage: getDisplayName(crop.growth_stage),
    harvest: Number(crop.harvest_quantity || 0),
    color: getCropColor(crop.crop_name),
  }));
}

function mapSeasonRecords(records = []) {
  return records.map((season) => {
    const water = Number(season.required_water)
      ? (Number(season.actual_water) /
          Number(season.required_water)) *
        100
      : 0;

    const fertilizer = Number(season.required_fertilizer)
      ? (Number(season.actual_fertilizer) /
          Number(season.required_fertilizer)) *
        100
      : 0;

    const hasCrops = Number(season.crop_count) > 0;

    return {
      id: season.season_id,
      name: `${getDisplayName(season.season_type)} ${season.year}`,
      period: `${season.start_month} – ${season.end_month}`,
      crops: Number(season.crop_count || 0),
      area: `${formatNumber(season.total_area, 1)} ${
        Number(season.total_area) === 1 ? "acre" : "acres"
      }`,
      water,
      fertilizer,
      status: !hasCrops
        ? "No crops recorded"
        : water > 100
          ? "Review water usage"
          : "Within expected range",
      statusType: water > 100 ? "warning" : "good",
    };
  });
}

function Sidebar({
  activePage,
  setActivePage,
  mobileOpen,
  setMobileOpen,
}) {
  const currentSeason = getCurrentSeason();
  return (
    <>
      {mobileOpen && (
        <button
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark">
            <Sprout size={23} strokeWidth={1.8} />
          </div>

          <div>
            <div className="brand-name">Fieldnote</div>
            <div className="brand-caption">
              AGRICULTURE MANAGEMENT
            </div>
          </div>

          <button
            className="mobile-close"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="side-navigation">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.label;

            return (
              <button
                key={item.label}
                className={`nav-item ${active ? "nav-active" : ""}`}
                onClick={() => {
                  setActivePage(item.label);
                  setMobileOpen(false);
                }}
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>

                {item.label === "Reports" && (
                  <span className="nav-count">2</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="season-card">
            <div className="season-card-icon">
              <Sun size={17} />
            </div>

            <div>
              <div className="season-card-label">CURRENT SEASON</div>
              <div className="season-card-title">{currentSeason.name}</div>
              <div className="season-card-detail">{currentSeason.period}</div>
            </div>
          </div>

          <button
            className={`nav-item settings-item ${
              activePage === "Settings" ? "nav-active" : ""
            }`}
            onClick={() => {
              setActivePage("Settings");
              setMobileOpen(false);
            }}
          >
            <Settings size={18} strokeWidth={1.8} />
            <span>Settings</span>
          </button>

          <div className="sidebar-footer">
            <div className="profile-avatar">SA</div>

            <div className="profile-details">
              <div className="profile-name">Farm Manager</div>
              <div className="profile-role">Administrator</div>
            </div>

            <ChevronDown size={16} className="profile-chevron" />
          </div>
        </div>
      </aside>
    </>
  );
}

function MetricCard({ label, value, unit, note, icon: Icon, tone }) {
  return (
    <article className="metric-card">
      <div className="metric-top">
        <span className="metric-label">{label}</span>

        <div className={`metric-icon ${tone}`}>
          <Icon size={19} strokeWidth={1.8} />
        </div>
      </div>

      <div className="metric-value">
        {value}
        {unit && <span>{unit}</span>}
      </div>

      <div className="metric-note">{note}</div>
    </article>
  );
}

function DashboardLoading() {
  return (
    <div
      style={{
        minHeight: "55vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        color: "#45645a",
      }}
    >
      <Sprout size={34} strokeWidth={1.5} />
      <h2 style={{ margin: "18px 0 6px" }}>
        Loading your farm records
      </h2>
      <p style={{ margin: 0, color: "#7b8980" }}>
        Connecting to the agriculture database...
      </p>
    </div>
  );
}

function DashboardError({ message, onRetry }) {
  return (
    <div
      style={{
        minHeight: "55vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "24px",
      }}
    >
      <div style={{ color: "#a34f3d" }}>
        <CloudRain size={34} />
      </div>

      <h2 style={{ marginBottom: "8px" }}>
        Dashboard data could not be loaded
      </h2>

      <p style={{ color: "#7b8980", maxWidth: "460px" }}>
        {message}
      </p>

      <button className="primary-button" onClick={onRetry}>
        Try again
      </button>
    </div>
  );
}

/* RESOURCE USAGE PAGE */

function ResourceUsagePage() {
  const [crops, setCrops] = useState([]);
  const [selectedCropId, setSelectedCropId] = useState("");
  const [waterUsed, setWaterUsed] = useState("");
  const [fertilizerUsed, setFertilizerUsed] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadCrops() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/crops`);

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Could not load crop records.");
      }

      const records = result.crops || [];
      setCrops(records);

      if (records.length > 0) {
        const firstCrop = records[0];
        setSelectedCropId(String(firstCrop.crop_id));
        setWaterUsed(String(firstCrop.actual_water_used ?? 0));
        setFertilizerUsed(
          String(firstCrop.actual_fertilizer_used ?? 0)
        );
      } else {
        setSelectedCropId("");
        setWaterUsed("");
        setFertilizerUsed("");
      }
    } catch (err) {
      console.error("Resource usage loading error:", err);
      setError(
        "Could not retrieve crop records. Check that the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCrops();
  }, []);

  const selectedCrop = crops.find(
    (crop) => String(crop.crop_id) === selectedCropId
  );

  function handleCropChange(value) {
    setSelectedCropId(value);
    setSuccess("");
    setError("");

    const crop = crops.find(
      (item) => String(item.crop_id) === value
    );

    if (crop) {
      setWaterUsed(String(crop.actual_water_used ?? 0));
      setFertilizerUsed(
        String(crop.actual_fertilizer_used ?? 0)
      );
    } else {
      setWaterUsed("");
      setFertilizerUsed("");
    }
  }

  const requiredWater = selectedCrop
    ? Number(selectedCrop.water_requirement_per_acre || 0) *
      Number(selectedCrop.cultivated_area || 0)
    : 0;

  const requiredFertilizer = selectedCrop
    ? Number(selectedCrop.fertilizer_requirement_per_acre || 0) *
      Number(selectedCrop.cultivated_area || 0)
    : 0;

  const waterPercentage = requiredWater
    ? (Number(waterUsed || 0) / requiredWater) * 100
    : 0;

  const fertilizerPercentage = requiredFertilizer
    ? (Number(fertilizerUsed || 0) / requiredFertilizer) * 100
    : 0;

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedCrop) {
      setError("Select a crop before recording resource usage.");
      return;
    }

    const water = Number(waterUsed);
    const fertilizer = Number(fertilizerUsed);

    if (
      waterUsed.trim() === "" ||
      fertilizerUsed.trim() === "" ||
      !Number.isFinite(water) ||
      !Number.isFinite(fertilizer) ||
      water < 0 ||
      fertilizer < 0
    ) {
      setError(
        "Enter valid non-negative values for water and fertilizer usage."
      );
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
          crop_id: selectedCrop.crop_id,
          actual_water_used: water,
          actual_fertilizer_used: fertilizer,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Could not save resource usage."
        );
      }

      setSuccess("Resource usage saved successfully.");
      await loadCrops();
    } catch (err) {
      console.error("Resource usage save error:", err);
      setError(err.message || "Could not save resource usage.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="placeholder-page">
        <RefreshCw size={28} />
        <h2>Loading resource records...</h2>
      </div>
    );
  }

  return (
    <>
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            RESOURCE MANAGEMENT
          </div>

          <h1>
            Track every <em>resource used.</em>
          </h1>

          <p>
            Record actual irrigation and fertilizer consumption for
            each registered crop.
          </p>
        </div>

        <div className="welcome-actions">
          <span className="preview-label">
            <span className="preview-dot" />
            DATABASE CONNECTED
          </span>

          <button
            className="secondary-button"
            onClick={loadCrops}
            disabled={saving}
          >
            <RefreshCw size={15} />
            Refresh records
          </button>
        </div>
      </section>

      {error && (
        <div
          style={{
            padding: "14px 18px",
            marginBottom: "20px",
            borderRadius: "10px",
            background: "#f9e9e5",
            color: "#934a3a",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {success && (
        <div
          style={{
            padding: "14px 18px",
            marginBottom: "20px",
            borderRadius: "10px",
            background: "#e8f1e9",
            color: "#315e43",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <CheckCircle2 size={18} />
          {success}
        </div>
      )}

      {crops.length === 0 ? (
        <section className="panel" style={{ padding: "36px" }}>
          <div style={{ textAlign: "center", color: "#718078" }}>
            <Sprout size={34} />
            <h2>No crops registered yet</h2>
            <p>
              Add a crop first. You can then record its water and
              fertilizer consumption here.
            </p>
          </div>
        </section>
      ) : (
        <>
          <section className="metric-grid">
            <MetricCard
              label="Crops monitored"
              value={formatNumber(crops.length)}
              note="Registered crop records"
              icon={Sprout}
              tone="sage"
            />

            <MetricCard
              label="Total water recorded"
              value={formatMillions(
                crops.reduce(
                  (sum, crop) =>
                    sum + Number(crop.actual_water_used || 0),
                  0
                )
              )}
              unit="M L"
              note="Across all registered crops"
              icon={Droplets}
              tone="blue"
            />

            <MetricCard
              label="Total fertilizer recorded"
              value={formatNumber(
                crops.reduce(
                  (sum, crop) =>
                    sum + Number(crop.actual_fertilizer_used || 0),
                  0
                )
              )}
              unit="kg"
              note="Across all registered crops"
              icon={FlaskConical}
              tone="gold"
            />
          </section>

          <section className="panel" style={{ padding: "28px" }}>
            <div className="panel-heading">
              <div>
                <div className="panel-kicker">USAGE ENTRY</div>
                <h2>Record resource consumption</h2>
                <p>
                  Enter the total actual amount used for the selected
                  crop. These values replace its previously recorded
                  totals.
                </p>
              </div>

              <div className="metric-icon blue">
                <Droplets size={20} />
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "20px",
                  marginTop: "26px",
                }}
              >
                <label style={fieldLabelStyle}>
                  Select crop
                  <select
                    value={selectedCropId}
                    onChange={(event) =>
                      handleCropChange(event.target.value)
                    }
                    style={fieldInputStyle}
                    required
                  >
                    {crops.map((crop) => (
                      <option
                        key={crop.crop_id}
                        value={crop.crop_id}
                      >
                        {crop.crop_name} — {crop.farm_name}
                      </option>
                    ))}
                  </select>
                </label>

                <label style={fieldLabelStyle}>
                  Actual water used (litres)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={waterUsed}
                    onChange={(event) =>
                      setWaterUsed(event.target.value)
                    }
                    style={fieldInputStyle}
                    placeholder="Enter water used in litres"
                    required
                  />
                </label>

                <label style={fieldLabelStyle}>
                  Actual fertilizer used (kg)
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={fertilizerUsed}
                    onChange={(event) =>
                      setFertilizerUsed(event.target.value)
                    }
                    style={fieldInputStyle}
                    placeholder="Enter fertilizer used in kg"
                    required
                  />
                </label>
              </div>

              {selectedCrop && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: "16px",
                    marginTop: "24px",
                  }}
                >
                  <div style={usageInfoStyle}>
                    <span style={usageLabelStyle}>
                      WATER REQUIREMENT
                    </span>
                    <strong style={usageValueStyle}>
                      {formatNumber(requiredWater)} L
                    </strong>
                    <span style={usageNoteStyle}>
                      {formatPercentage(waterPercentage)} of requirement
                    </span>
                  </div>

                  <div style={usageInfoStyle}>
                    <span style={usageLabelStyle}>
                      FERTILIZER REQUIREMENT
                    </span>
                    <strong style={usageValueStyle}>
                      {formatNumber(requiredFertilizer)} kg
                    </strong>
                    <span style={usageNoteStyle}>
                      {formatPercentage(fertilizerPercentage)} of requirement
                    </span>
                  </div>
                </div>
              )}

              <div
                style={{
                  display: "flex",
                  justifyContent: "flex-end",
                  marginTop: "26px",
                }}
              >
                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving || !selectedCrop}
                >
                  {saving ? (
                    <RefreshCw size={16} />
                  ) : (
                    <Save size={16} />
                  )}
                  {saving ? "Saving..." : "Save resource usage"}
                </button>
              </div>
            </form>
          </section>

          <section className="panel crops-panel">
            <div className="panel-heading crops-heading">
              <div>
                <div className="panel-kicker">RESOURCE REGISTER</div>
                <h2>Recorded consumption</h2>
                <p>
                  Current resource totals for each registered crop
                </p>
              </div>
            </div>

            <div className="table-wrap">
              <table className="crop-table">
                <thead>
                  <tr>
                    <th>CROP</th>
                    <th>FARM</th>
                    <th>WATER USED</th>
                    <th>WATER UTILIZATION</th>
                    <th>FERTILIZER USED</th>
                    <th>FERTILIZER UTILIZATION</th>
                  </tr>
                </thead>

                <tbody>
                  {crops.map((crop) => {
                    const requiredWater =
                      Number(crop.water_requirement_per_acre || 0) *
                      Number(crop.cultivated_area || 0);

                    const requiredFertilizer =
                      Number(crop.fertilizer_requirement_per_acre || 0) *
                      Number(crop.cultivated_area || 0);

                    const waterPercentage = requiredWater
                      ? (Number(crop.actual_water_used || 0) /
                          requiredWater) *
                        100
                      : 0;

                    const fertilizerPercentage = requiredFertilizer
                      ? (Number(crop.actual_fertilizer_used || 0) /
                          requiredFertilizer) *
                        100
                      : 0;

                    return (
                      <tr key={crop.crop_id}>
                        <td>
                          <div className="crop-name-cell">
                            <div
                              className={`crop-avatar ${getCropColor(
                                crop.crop_name
                              )}`}
                            >
                              <Leaf size={16} />
                            </div>

                            <div>
                              <strong>{crop.crop_name}</strong>
                              <span>
                                {getDisplayName(crop.season_type)}{" "}
                                {crop.year}
                              </span>
                            </div>
                          </div>
                        </td>

                        <td className="farm-cell">
                          <MapPin size={13} />
                          {crop.farm_name}
                        </td>

                        <td>
                          {formatNumber(crop.actual_water_used)} L
                        </td>

                        <td>
                          <span
                            className={`usage-value ${
                              waterPercentage > 100
                                ? "usage-warning"
                                : ""
                            }`}
                          >
                            {formatPercentage(waterPercentage)}
                          </span>
                        </td>

                        <td>
                          {formatNumber(
                            crop.actual_fertilizer_used
                          )}{" "}
                          kg
                        </td>

                        <td>
                          <span
                            className={`usage-value ${
                              fertilizerPercentage > 100
                                ? "usage-warning"
                                : ""
                            }`}
                          >
                            {formatPercentage(fertilizerPercentage)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </>
  );
}

const fieldLabelStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "9px",
  color: "#45645a",
  fontSize: "13px",
  fontWeight: 600,
};

const fieldInputStyle = {
  width: "100%",
  minHeight: "46px",
  boxSizing: "border-box",
  padding: "11px 13px",
  border: "1px solid #d9e0d8",
  borderRadius: "8px",
  background: "#fff",
  color: "#263e34",
  font: "inherit",
  outlineColor: "#789984",
};

const usageInfoStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "8px",
  padding: "18px",
  border: "1px solid #e5e9e2",
  borderRadius: "10px",
  background: "#f8f8f3",
};

const usageLabelStyle = {
  color: "#7b8980",
  fontSize: "10px",
  fontWeight: 700,
  letterSpacing: "1px",
};

const usageValueStyle = {
  color: "#24483a",
  fontSize: "23px",
  fontWeight: 600,
};

const usageNoteStyle = {
  color: "#7b8980",
  fontSize: "12px",
};

/* DASHBOARD OVERVIEW */

function Overview({ dashboard, setActivePage }) {
  const metrics = dashboard.metrics || {};
  const crops = mapCropRecords(dashboard.cropPerformance);
  const seasons = mapSeasonRecords(dashboard.seasonalOverview);

  const totalFarms = Number(metrics.totalFarms || 0);
  const totalCrops = Number(metrics.totalCrops || 0);
  const actualWater = Number(metrics.actualWater || 0);
  const requiredWater = Number(metrics.requiredWater || 0);
  const actualFertilizer = Number(metrics.actualFertilizer || 0);
  const requiredFertilizer = Number(metrics.requiredFertilizer || 0);
  const totalHarvest = Number(metrics.totalHarvest || 0);

  const seasonCount = new Set(
    crops
      .map((crop) => crop.variety)
      .filter((season) => season !== "Season not assigned")
  ).size;

  const highestWaterCrop = [...crops].sort(
    (a, b) => b.water - a.water
  )[0];

  const waterInsight = highestWaterCrop
    ? highestWaterCrop.water > 100
      ? `${highestWaterCrop.name} currently uses ${formatPercentage(
          highestWaterCrop.water
        )} of its estimated water requirement. Review irrigation records and check for possible wastage.`
      : `${highestWaterCrop.name} has the highest recorded water utilization at ${formatPercentage(
          highestWaterCrop.water
        )}. Continue monitoring its irrigation records.`
    : "Add crop records to start monitoring water consumption.";

  return (
    <>
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            YOUR AGRICULTURAL OVERVIEW
          </div>

          <h1>
            A clearer view of <em>every harvest.</em>
          </h1>

          <p>
            Monitor your farms, manage resources and make informed
            cultivation decisions.
          </p>
        </div>

        <div className="welcome-actions">
          <span className="preview-label">
            <span className="preview-dot" />
            LIVE DATABASE
          </span>

          <button
            className="primary-button"
            onClick={() => setActivePage("Farms")}
          >
            <Plus size={17} />
            Add a farm
          </button>
        </div>
      </section>

      <section className="metric-grid">
        <MetricCard
          label="Registered farms"
          value={formatNumber(totalFarms).padStart(2, "0")}
          note="Saved in the agriculture database"
          icon={Tractor}
          tone="green"
        />

        <MetricCard
          label="Active crops"
          value={formatNumber(totalCrops).padStart(2, "0")}
          note={`Across ${seasonCount} cultivation seasons`}
          icon={Sprout}
          tone="sage"
        />

        <MetricCard
          label="Water recorded"
          value={formatMillions(actualWater)}
          unit="M L"
          note={`Against ${formatMillions(requiredWater)}M L required`}
          icon={Droplets}
          tone="blue"
        />

        <MetricCard
          label="Fertilizer recorded"
          value={formatNumber(actualFertilizer)}
          unit="kg"
          note={`Against ${formatNumber(requiredFertilizer)} kg required`}
          icon={FlaskConical}
          tone="gold"
        />
      </section>

      <section className="main-grid">
        <article className="panel resource-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">RESOURCE MONITORING</div>
              <h2>Consumption overview</h2>
              <p>
                Actual usage compared with estimated requirements
              </p>
            </div>

            <button
              className="icon-button"
              aria-label="Open resource usage"
              onClick={() => setActivePage("Resource usage")}
            >
              <ArrowUpRight size={18} />
            </button>
          </div>

          <div className="resource-summary">
            <div className="resource-summary-item">
              <div className="resource-dot water-dot" />

              <div>
                <span>Water used</span>
                <strong>{formatMillions(actualWater)}M L</strong>
              </div>
            </div>

            <div className="resource-summary-item">
              <div className="resource-dot fertilizer-dot" />

              <div>
                <span>Fertilizer used</span>
                <strong>{formatNumber(actualFertilizer)} kg</strong>
              </div>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <i className="legend-required" />
              Required
            </span>

            <span>
              <i className="legend-used" />
              Actual usage
            </span>
          </div>

          <div className="crop-chart">
            {crops.map((crop) => (
              <div className="crop-chart-row" key={crop.id}>
                <div className="crop-chart-name">{crop.name}</div>

                <div className="crop-chart-bars">
                  <div className="chart-bar-track">
                    <div
                      className="chart-bar required-bar"
                      style={{ width: "83.33%" }}
                    />
                  </div>

                  <div className="chart-bar-track">
                    <div
                      className={`chart-bar actual-bar ${crop.color}`}
                      style={{
                        width: `${Math.min(crop.water, 120) / 1.2}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="crop-chart-value">
                  {formatNumber(crop.water)}%
                </div>
              </div>
            ))}

            {crops.length === 0 && (
              <p>No crop records are available yet.</p>
            )}
          </div>

          <div className="chart-footnote">
            <span>Water utilization by crop</span>
            <span>100% = estimated requirement</span>
          </div>
        </article>

        <article className="panel season-panel">
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">CULTIVATION CYCLE</div>
              <h2>Seasonal overview</h2>
              <p>Resource utilization by season</p>
            </div>

            <CalendarDays size={19} className="heading-icon" />
          </div>

          <div className="season-list">
            {seasons.map((season) => (
              <div className="season-entry" key={season.id}>
                <div className="season-entry-top">
                  <div>
                    <h3>{season.name}</h3>
                    <span>{season.period}</span>
                  </div>

                  <span className={`season-status ${season.statusType}`}>
                    {season.statusType === "good" ? (
                      <CheckCircle2 size={13} />
                    ) : (
                      <Clock3 size={13} />
                    )}
                    {season.status}
                  </span>
                </div>

                <div className="season-details">
                  <span>{season.crops} crops</span>
                  <span>{season.area}</span>
                </div>

                <div className="season-resource-line">
                  <span>Water</span>
                  <strong>{formatPercentage(season.water)}</strong>
                </div>

                <div className="season-resource-line">
                  <span>Fertilizer</span>
                  <strong>{formatPercentage(season.fertilizer)}</strong>
                </div>
              </div>
            ))}

            {seasons.length === 0 && (
              <p>No cultivation seasons are available yet.</p>
            )}
          </div>

          <button
            className="text-link"
            onClick={() => setActivePage("Reports")}
          >
            View seasonal reports <ChevronRight size={16} />
          </button>
        </article>
      </section>

      <section className="panel crops-panel">
        <div className="panel-heading crops-heading">
          <div>
            <div className="panel-kicker">CULTIVATION RECORDS</div>
            <h2>Crop performance</h2>
            <p>Resource consumption across registered crops</p>
          </div>

          <button
            className="secondary-button"
            onClick={() => setActivePage("Crops")}
          >
            View all crops <ArrowUpRight size={15} />
          </button>
        </div>

        <div className="table-wrap">
          <table className="crop-table">
            <thead>
              <tr>
                <th>CROP</th>
                <th>FARM</th>
                <th>AREA</th>
                <th>WATER USAGE</th>
                <th>FERTILIZER</th>
                <th>GROWTH STAGE</th>
              </tr>
            </thead>

            <tbody>
              {crops.map((crop) => (
                <tr key={crop.id}>
                  <td>
                    <div className="crop-name-cell">
                      <div className={`crop-avatar ${crop.color}`}>
                        <Leaf size={16} />
                      </div>

                      <div>
                        <strong>{crop.name}</strong>
                        <span>{crop.variety}</span>
                      </div>
                    </div>
                  </td>

                  <td className="farm-cell">
                    <MapPin size={13} />
                    {crop.farm}
                  </td>

                  <td>{crop.area}</td>

                  <td>
                    <span
                      className={`usage-value ${
                        crop.water > 100 ? "usage-warning" : ""
                      }`}
                    >
                      {formatPercentage(crop.water)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`usage-value ${
                        crop.fertilizer > 100 ? "usage-warning" : ""
                      }`}
                    >
                      {formatPercentage(crop.fertilizer)}
                    </span>
                  </td>

                  <td>
                    <span className="growth-badge">{crop.stage}</span>
                  </td>
                </tr>
              ))}

              {crops.length === 0 && (
                <tr>
                  <td colSpan="6">No crop records found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>Showing {crops.length} registered crop records</span>

          <button onClick={() => setActivePage("Crops")}>
            Explore crop records <ArrowUpRight size={14} />
          </button>
        </div>
      </section>

      <section className="bottom-grid">
        <article className="insight-card">
          <div className="insight-icon">
            <CloudRain size={20} />
          </div>

          <div>
            <div className="panel-kicker">RESOURCE INSIGHT</div>
            <h3>
              {highestWaterCrop
                ? `Review water consumption for ${highestWaterCrop.name}`
                : "Water consumption insight"}
            </h3>

            <p>{waterInsight}</p>
          </div>

          <button
            aria-label="View resource usage"
            onClick={() => setActivePage("Resource usage")}
          >
            <ArrowUpRight size={18} />
          </button>
        </article>

        <article className="insight-card harvest-card">
          <div className="insight-icon harvest-icon">
            <Sprout size={20} />
          </div>

          <div>
            <div className="panel-kicker">HARVEST TRACKING</div>
            <h3>{formatNumber(totalHarvest)} kg recorded harvest</h3>

            <p>
              Harvest quantities are calculated from the registered
              crop records in your agriculture database.
            </p>
          </div>

          <button
            aria-label="View crop records"
            onClick={() => setActivePage("Crops")}
          >
            <ArrowUpRight size={18} />
          </button>
        </article>
      </section>

      <footer className="dashboard-footer">
        <span>FIELDNOTE · SUSTAINABLE AGRICULTURE MANAGEMENT</span>
        <span>CONNECTED TO LOCAL DATABASE</span>
      </footer>
    </>
  );
}


/* REPORTS PAGE */

function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadReport() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/dashboard`);

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Could not load report data.");
      }

      setReport(result);
    } catch (err) {
      console.error("Reports loading error:", err);
      setError(
        "Could not load reports. Check that the backend server is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReport();
  }, []);

  if (loading) {
    return (
      <div className="placeholder-page">
        <RefreshCw size={28} />
        <h2>Preparing resource reports...</h2>
        <p>Retrieving the latest agriculture records.</p>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="placeholder-page">
        <AlertCircle size={30} />
        <h2>Reports could not be loaded</h2>
        <p>{error || "No report data is available."}</p>
        <button className="primary-button" onClick={loadReport}>
          Try again
        </button>
      </div>
    );
  }

  const metrics = report.metrics || {};
  const crops = report.cropPerformance || [];
  const seasons = report.seasonalOverview || [];

  const getPercentage = (actual, required) => {
    const requirement = Number(required || 0);

    return requirement > 0
      ? (Number(actual || 0) / requirement) * 100
      : 0;
  };

  const getUsageStatus = (percentage) => {
    if (percentage > 100) return "Exceeds requirement";
    if (percentage < 90) return "Below requirement";
    return "Within expected range";
  };

  const getRecommendations = (crop) => {
    const water = getPercentage(
      crop.actual_water_used,
      crop.required_water
    );

    const fertilizer = getPercentage(
      crop.actual_fertilizer_used,
      crop.required_fertilizer
    );

    const recommendations = [];

    if (water > 100) {
      recommendations.push({
        type: "warning",
        resource: "Water",
        message:
          "Usage exceeds the estimated requirement. Review irrigation and check for possible wastage.",
      });
    } else if (water < 90) {
      recommendations.push({
        type: "notice",
        resource: "Water",
        message:
          "Usage is below the estimated requirement. Check crop conditions before deciding whether additional irrigation is needed.",
      });
    } else {
      recommendations.push({
        type: "good",
        resource: "Water",
        message:
          "Water usage is within the expected project range. Maintain current monitoring.",
      });
    }

    if (fertilizer > 100) {
      recommendations.push({
        type: "warning",
        resource: "Fertilizer",
        message:
          "Usage exceeds the estimated requirement. Review fertilizer application.",
      });
    } else if (fertilizer < 90) {
      recommendations.push({
        type: "notice",
        resource: "Fertilizer",
        message:
          "Usage is below the estimated requirement. Check crop conditions before deciding whether additional fertilizer is needed.",
      });
    } else {
      recommendations.push({
        type: "good",
        resource: "Fertilizer",
        message:
          "Fertilizer usage is within the expected project range. Maintain current resource management.",
      });
    }

    return recommendations;
  };

  const totalWaterRequired = Number(metrics.requiredWater || 0);
  const totalWaterUsed = Number(metrics.actualWater || 0);
  const totalFertilizerRequired = Number(metrics.requiredFertilizer || 0);
  const totalFertilizerUsed = Number(metrics.actualFertilizer || 0);

  const waterPercentage = getPercentage(
    totalWaterUsed,
    totalWaterRequired
  );

  const fertilizerPercentage = getPercentage(
    totalFertilizerUsed,
    totalFertilizerRequired
  );

  return (
    <>
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            AGRICULTURAL ANALYTICS
          </div>

          <h1>
            Resource <em>performance reports.</em>
          </h1>

          <p>
            Compare estimated requirements with actual consumption
            across crops and cultivation seasons.
          </p>
        </div>

        <div className="welcome-actions">
          <span className="preview-label">
            <span className="preview-dot" />
            LIVE DATABASE
          </span>

          <button
            className="secondary-button"
            onClick={loadReport}
            disabled={loading}
          >
            <RefreshCw size={15} />
            Refresh reports
          </button>
        </div>
      </section>

      <section className="metric-grid">
        <MetricCard
          label="Water utilization"
          value={formatPercentage(waterPercentage)}
          note={`${formatMillions(totalWaterUsed)}M L used of ${formatMillions(totalWaterRequired)}M L required`}
          icon={Droplets}
          tone="blue"
        />

        <MetricCard
          label="Fertilizer utilization"
          value={formatPercentage(fertilizerPercentage)}
          note={`${formatNumber(totalFertilizerUsed)} kg used of ${formatNumber(totalFertilizerRequired)} kg required`}
          icon={FlaskConical}
          tone="gold"
        />

        <MetricCard
          label="Registered crops"
          value={formatNumber(metrics.totalCrops)}
          note="Across all cultivation seasons"
          icon={Sprout}
          tone="sage"
        />

        <MetricCard
          label="Total harvest"
          value={formatNumber(metrics.totalHarvest)}
          unit="kg"
          note="Recorded harvest quantity"
          icon={Leaf}
          tone="green"
        />
      </section>

      <section className="panel crops-panel">
        <div className="panel-heading crops-heading">
          <div>
            <div className="panel-kicker">CROP-WISE ANALYSIS</div>
            <h2>Resource consumption comparison</h2>
            <p>
              Actual consumption compared with each crop's
              estimated resource requirement
            </p>
          </div>
        </div>

        <div className="table-wrap">
          <table className="crop-table">
            <thead>
              <tr>
                <th>CROP / FARM</th>
                <th>SEASON</th>
                <th>WATER REQUIRED</th>
                <th>WATER USED</th>
                <th>WATER %</th>
                <th>FERTILIZER REQUIRED</th>
                <th>FERTILIZER USED</th>
                <th>FERTILIZER %</th>
              </tr>
            </thead>

            <tbody>
              {crops.map((crop) => {
                const water = getPercentage(
                  crop.actual_water_used,
                  crop.required_water
                );

                const fertilizer = getPercentage(
                  crop.actual_fertilizer_used,
                  crop.required_fertilizer
                );

                return (
                  <tr key={crop.crop_id}>
                    <td>
                      <div className="crop-name-cell">
                        <div
                          className={`crop-avatar ${getCropColor(
                            crop.crop_name
                          )}`}
                        >
                          <Leaf size={16} />
                        </div>

                        <div>
                          <strong>{crop.crop_name}</strong>
                          <span>{crop.farm_name}</span>
                        </div>
                      </div>
                    </td>

                    <td>
                      {crop.season_type
                        ? `${getDisplayName(crop.season_type)} ${crop.year}`
                        : "Not assigned"}
                    </td>

                    <td>{formatNumber(crop.required_water)} L</td>
                    <td>{formatNumber(crop.actual_water_used)} L</td>

                    <td>
                      <span
                        className={`usage-value ${
                          water > 100 ? "usage-warning" : ""
                        }`}
                      >
                        {formatPercentage(water)}
                      </span>
                    </td>

                    <td>
                      {formatNumber(crop.required_fertilizer)} kg
                    </td>
                    <td>
                      {formatNumber(crop.actual_fertilizer_used)} kg
                    </td>

                    <td>
                      <span
                        className={`usage-value ${
                          fertilizer > 100 ? "usage-warning" : ""
                        }`}
                      >
                        {formatPercentage(fertilizer)}
                      </span>
                    </td>
                  </tr>
                );
              })}

              {crops.length === 0 && (
                <tr>
                  <td colSpan="8">No crop records available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="table-footer">
          <span>{crops.length} crop records included in this report</span>
        </div>
      </section>

      <section className="panel" style={{ padding: "28px", marginTop: "24px" }}>
        <div className="panel-heading">
          <div>
            <div className="panel-kicker">SEASONAL ANALYSIS</div>
            <h2>Resource utilization by season</h2>
            <p>Compare consumption across cultivation cycles</p>
          </div>

          <CalendarDays size={20} className="heading-icon" />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
            gap: "18px",
            marginTop: "24px",
          }}
        >
          {seasons.map((season) => {
            const water = getPercentage(
              season.actual_water,
              season.required_water
            );

            const fertilizer = getPercentage(
              season.actual_fertilizer,
              season.required_fertilizer
            );

            return (
              <article
                key={season.season_id}
                style={{
                  padding: "22px",
                  border: "1px solid #e5e9e2",
                  borderRadius: "10px",
                  background: "#fafaf6",
                }}
              >
                <div className="panel-kicker">
                  {season.season_type} {season.year}
                </div>

                <h3
                  style={{
                    color: "#24483a",
                    fontSize: "20px",
                    margin: "8px 0",
                  }}
                >
                  {season.start_month} – {season.end_month}
                </h3>

                <p style={{ color: "#7b8980", fontSize: "13px" }}>
                  {season.crop_count} crops ·{" "}
                  {formatNumber(season.total_area, 1)} acres
                </p>

                <div style={{ marginTop: "22px" }}>
                  <div className="season-resource-line">
                    <span>Water utilization</span>
                    <strong>{formatPercentage(water)}</strong>
                  </div>

                  <div
                    style={{
                      height: "7px",
                      borderRadius: "10px",
                      background: "#e7ebe4",
                      overflow: "hidden",
                      margin: "9px 0 18px",
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.min(water, 100)}%`,
                        height: "100%",
                        background: water > 100 ? "#b66c4e" : "#789984",
                        borderRadius: "10px",
                      }}
                    />
                  </div>

                  <div className="season-resource-line">
                    <span>Fertilizer utilization</span>
                    <strong>{formatPercentage(fertilizer)}</strong>
                  </div>

                  <div
                    style={{
                      height: "7px",
                      borderRadius: "10px",
                      background: "#e7ebe4",
                      overflow: "hidden",
                      margin: "9px 0 18px",
                    }}
                  >
                    <div
                      style={{
                        width: `${Math.min(fertilizer, 100)}%`,
                        height: "100%",
                        background:
                          fertilizer > 100 ? "#b66c4e" : "#b39b69",
                        borderRadius: "10px",
                      }}
                    />
                  </div>

                  <div
                    style={{
                      borderTop: "1px solid #e5e9e2",
                      paddingTop: "14px",
                      fontSize: "12px",
                      color: "#718078",
                      lineHeight: 1.8,
                    }}
                  >
                    Water: {formatNumber(season.actual_water)} /{" "}
                    {formatNumber(season.required_water)} L
                    <br />
                    Fertilizer: {formatNumber(season.actual_fertilizer)} /{" "}
                    {formatNumber(season.required_fertilizer)} kg
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {seasons.length === 0 && (
          <p>No seasonal records are available.</p>
        )}
      </section>

      <section className="panel" style={{ padding: "28px", marginTop: "24px" }}>
        <div className="panel-heading">
          <div>
            <div className="panel-kicker">RESOURCE MANAGEMENT</div>
            <h2>Crop-wise recommendations</h2>
            <p>
              Rule-based observations from recorded resource
              consumption
            </p>
          </div>

          <Sprout size={20} className="heading-icon" />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "16px",
            marginTop: "22px",
          }}
        >
          {crops.map((crop) => (
            <article
              key={crop.crop_id}
              style={{
                padding: "20px",
                border: "1px solid #e5e9e2",
                borderRadius: "10px",
                background: "#fafaf6",
              }}
            >
              <div className="crop-name-cell">
                <div className={`crop-avatar ${getCropColor(crop.crop_name)}`}>
                  <Leaf size={16} />
                </div>

                <div>
                  <strong>{crop.crop_name}</strong>
                  <span>{crop.farm_name}</span>
                </div>
              </div>

              <div style={{ marginTop: "18px" }}>
                {getRecommendations(crop).map((item) => (
                  <div
                    key={item.resource}
                    style={{
                      display: "flex",
                      gap: "10px",
                      alignItems: "flex-start",
                      marginTop: "13px",
                      color:
                        item.type === "warning"
                          ? "#a34f3d"
                          : item.type === "good"
                            ? "#456b50"
                            : "#8a7548",
                      fontSize: "13px",
                      lineHeight: 1.6,
                    }}
                  >
                    {item.type === "warning" ? (
                      <AlertCircle size={17} />
                    ) : (
                      <CheckCircle2 size={17} />
                    )}

                    <div>
                      <strong>{item.resource}</strong>
                      <p style={{ margin: "3px 0 0", color: "#718078" }}>
                        {item.message}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </article>
          ))}

          {crops.length === 0 && (
            <p>No crop records are available for recommendations.</p>
          )}
        </div>
      </section>

      <footer className="dashboard-footer" style={{ marginTop: "28px" }}>
        <span>FIELDNOTE · RESOURCE PERFORMANCE REPORT</span>
        <span>GENERATED FROM LIVE DATABASE RECORDS</span>
      </footer>
    </>
  );
}


function PlaceholderPage({ page, setActivePage }) {
  const pageIcons = {
    Farms: Tractor,
    Crops: Sprout,
    "Resource usage": Droplets,
    Reports: ChartColumnIncreasing,
    Settings,
  };

  const Icon = pageIcons[page] || Sprout;

  return (
    <div className="placeholder-page">
      <div className="placeholder-icon">
        <Icon size={30} />
      </div>

      <div className="panel-kicker">WORKSPACE</div>
      <h1>{page}</h1>

      <p>
        This section is part of the application plan. We'll build its
        functional screens and connect them to the database in the
        next stages.
      </p>

      <button
        className="primary-button"
        onClick={() => setActivePage("Overview")}
      >
        <LayoutDashboard size={16} />
        Return to overview
      </button>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/dashboard`);

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(
          result.message || "The dashboard request was unsuccessful."
        );
      }

      setDashboard(result);
    } catch (err) {
      console.error("Dashboard loading error:", err);
      setError(
        "Make sure the backend server is running at http://localhost:5000, then try again."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (activePage === "Overview") {
      loadDashboard();
    }
  }, [activePage]);

  return (
    <div className="app-shell">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div className="breadcrumb">
              Workspace <ChevronRight size={14} />{" "}
              <strong>{activePage}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="topbar-date">
              <CalendarDays size={15} />
              <span>2026 · Agriculture records</span>
            </div>

            <button className="topbar-icon" aria-label="Search">
              <Search size={18} />
            </button>

            <button
              className="topbar-icon notification-button"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span />
            </button>

            <div className="topbar-divider" />

            <div className="topbar-user">
              <div className="profile-avatar small-avatar">SA</div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Overview" ? (
            loading ? (
              <DashboardLoading />
            ) : error ? (
              <DashboardError
                message={error}
                onRetry={loadDashboard}
              />
            ) : dashboard ? (
              <Overview
                dashboard={dashboard}
                setActivePage={setActivePage}
              />
            ) : null
          ) : activePage === "Farms" ? (
            <FarmsPage />
          ) : activePage === "Crops" ? (
            <CropsPage />
          ) : activePage === "Resource usage" ? (
            <ResourceUsagePage />
          ) : activePage === "Reports" ? (
            <ReportsPage />
          ) : activePage === "Settings" ? (
            <SettingsPage />
          ) : (
            <PlaceholderPage
              page={activePage}
              setActivePage={setActivePage}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;