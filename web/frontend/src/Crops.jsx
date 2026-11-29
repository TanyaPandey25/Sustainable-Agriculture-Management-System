
import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Sprout,
  MapPin,
  CalendarDays,
  Droplets,
  FlaskConical,
  Pencil,
  X,
  Leaf,
  Wheat,
  RefreshCw,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

const colors = {
  forest: "#234d3c",
  forestDark: "#193b2e",
  text: "#263d32",
  muted: "#879187",
  sage: "#eaf0e8",
  sageDark: "#dce7d9",
  background: "#f7f7f2",
  white: "#ffffff",
  border: "#e7e9e2",
  gold: "#b99b60",
  orange: "#c98257",
};

const initialForm = {
  crop_name: "",
  farm_id: "",
  season_id: "",
  cultivated_area: "",
  water_requirement_per_acre: "",
  fertilizer_requirement_per_acre: "",
};

const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  padding: "12px 13px",
  border: `1px solid ${colors.border}`,
  borderRadius: "9px",
  background: colors.white,
  color: colors.text,
  fontSize: "13px",
  outline: "none",
};

const labelStyle = {
  display: "block",
  marginBottom: "7px",
  fontSize: "12px",
  fontWeight: 600,
  color: colors.text,
};

function formatNumber(value) {
  return Number(value || 0).toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  });
}

function formatStage(stage) {
  if (!stage) return "Not started";

  return stage
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function getStageColor(stage) {
  switch (stage) {
    case "HARVESTED":
      return { background: "#e6efe5", color: "#386344" };
    case "MATURITY":
      return { background: "#f4edda", color: "#92743c" };
    case "FLOWERING":
      return { background: "#f5e9dc", color: "#a66c43" };
    case "VEGETATIVE":
      return { background: "#e8eee3", color: "#55734b" };
    case "SEEDLING":
      return { background: "#e8f0ed", color: "#527b6b" };
    default:
      return { background: "#eeeeeb", color: "#777d74" };
  }
}

function StatCard({ icon: Icon, label, value, detail }) {
  return (
    <div
      style={{
        background: colors.white,
        border: `1px solid ${colors.border}`,
        borderRadius: "13px",
        padding: "19px",
        minWidth: 0,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "16px",
        }}
      >
        <span style={{ fontSize: "12px", color: colors.muted }}>{label}</span>
        <div
          style={{
            width: "34px",
            height: "34px",
            borderRadius: "10px",
            background: colors.sage,
            color: colors.forest,
            display: "grid",
            placeItems: "center",
          }}
        >
          <Icon size={17} />
        </div>
      </div>

      <div
        style={{
          fontFamily: "Georgia, serif",
          fontSize: "27px",
          color: colors.text,
          marginBottom: "5px",
        }}
      >
        {value}
      </div>

      <div style={{ fontSize: "11px", color: colors.muted }}>{detail}</div>
    </div>
  );
}

function CropModal({ crop, farms, seasons, onClose, onSaved }) {
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (crop) {
      setForm({
        crop_name: crop.crop_name || "",
        farm_id: String(crop.farm_id || ""),
        season_id: String(crop.season_id || ""),
        cultivated_area: String(crop.cultivated_area ?? ""),
        water_requirement_per_acre: String(
          crop.water_requirement_per_acre ?? ""
        ),
        fertilizer_requirement_per_acre: String(
          crop.fertilizer_requirement_per_acre ?? ""
        ),
      });
    } else {
      setForm(initialForm);
    }
  }, [crop]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  const totalWater =
    Number(form.cultivated_area || 0) *
    Number(form.water_requirement_per_acre || 0);

  const totalFertilizer =
    Number(form.cultivated_area || 0) *
    Number(form.fertilizer_requirement_per_acre || 0);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (
      !form.crop_name.trim() ||
      !form.farm_id ||
      !form.season_id ||
      !form.cultivated_area ||
      !form.water_requirement_per_acre ||
      !form.fertilizer_requirement_per_acre
    ) {
      setError("Please complete all fields before saving.");
      return;
    }

    const area = Number(form.cultivated_area);
    const water = Number(form.water_requirement_per_acre);
    const fertilizer = Number(form.fertilizer_requirement_per_acre);

    if (!Number.isFinite(area) || area <= 0) {
      setError("Cultivated area must be greater than zero.");
      return;
    }

    if (
      !Number.isFinite(water) ||
      water < 0 ||
      !Number.isFinite(fertilizer) ||
      fertilizer < 0
    ) {
      setError("Resource requirements cannot be negative.");
      return;
    }

    const payload = {
      crop_name: form.crop_name.trim(),
      farm_id: Number(form.farm_id),
      season_id: Number(form.season_id),
      cultivated_area: area,
      water_requirement_per_acre: water,
      fertilizer_requirement_per_acre: fertilizer,
    };

    setSaving(true);

    try {
      const url = crop
        ? `${API_URL}/crops/${crop.crop_id}`
        : `${API_URL}/crops`;

      const response = await fetch(url, {
        method: crop ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error || result.message || "Unable to save crop."
        );
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "rgba(20, 35, 27, 0.48)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "18px",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          background: colors.white,
          width: "100%",
          maxWidth: "590px",
          maxHeight: "92vh",
          overflowY: "auto",
          borderRadius: "16px",
          padding: "27px",
          boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: "23px",
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "25px",
                color: colors.text,
              }}
            >
              {crop ? "Edit crop details" : "Register a crop"}
            </div>
            <p
              style={{
                fontSize: "12px",
                color: colors.muted,
                margin: "7px 0 0",
              }}
            >
              {crop
                ? "Update the crop's cultivation information."
                : "Add a crop to a farm and cultivation season."}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              background: colors.sage,
              borderRadius: "8px",
              width: "34px",
              height: "34px",
              cursor: "pointer",
              color: colors.forest,
            }}
          >
            <X size={17} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Crop name</label>
            <input
              style={inputStyle}
              name="crop_name"
              value={form.crop_name}
              onChange={updateField}
              placeholder="e.g. Tomato"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "13px",
              marginBottom: "16px",
            }}
          >
            <div>
              <label style={labelStyle}>Select farm</label>
              <select
                style={inputStyle}
                name="farm_id"
                value={form.farm_id}
                onChange={updateField}
              >
                <option value="">Choose farm</option>
                {farms.map((farm) => (
                  <option key={farm.farm_id} value={farm.farm_id}>
                    {farm.farm_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Cultivation season</label>
              <select
                style={inputStyle}
                name="season_id"
                value={form.season_id}
                onChange={updateField}
              >
                <option value="">Choose season</option>
                {seasons.map((season) => (
                  <option key={season.season_id} value={season.season_id}>
                    {season.season_type} {season.year} ·{" "}
                    {season.start_month}–{season.end_month} · #{season.season_id}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: "16px" }}>
            <label style={labelStyle}>Cultivated area (acres)</label>
            <input
              style={inputStyle}
              type="number"
              min="0.01"
              step="any"
              name="cultivated_area"
              value={form.cultivated_area}
              onChange={updateField}
              placeholder="Enter area in acres"
            />
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "13px",
              marginBottom: "18px",
            }}
          >
            <div>
              <label style={labelStyle}>Water per acre (litres)</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="any"
                name="water_requirement_per_acre"
                value={form.water_requirement_per_acre}
                onChange={updateField}
                placeholder="e.g. 2500000"
              />
            </div>

            <div>
              <label style={labelStyle}>Fertilizer per acre (kg)</label>
              <input
                style={inputStyle}
                type="number"
                min="0"
                step="any"
                name="fertilizer_requirement_per_acre"
                value={form.fertilizer_requirement_per_acre}
                onChange={updateField}
                placeholder="e.g. 120"
              />
            </div>
          </div>

          <div
            style={{
              background: colors.sage,
              borderRadius: "11px",
              padding: "15px",
              marginBottom: "18px",
            }}
          >
            <div
              style={{
                fontSize: "11px",
                fontWeight: 700,
                color: colors.forest,
                letterSpacing: "0.5px",
                marginBottom: "12px",
              }}
            >
              CALCULATED RESOURCE REQUIREMENTS
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "12px",
              }}
            >
              <div>
                <div style={{ fontSize: "11px", color: colors.muted }}>
                  Total water
                </div>
                <div
                  style={{
                    fontFamily: "Georgia, serif",
                    fontSize: "19px",
                    color: colors.text,
                    marginTop: "4px",
                  }}
                >
                  {formatNumber(totalWater)} L
                </div>
              </div>

              <div>
                <div style={{ fontSize: "11px", color: colors.muted }}>
                  Total fertilizer
                </div>
                <div
                  style={{
                    fontFamily: "Georgia, serif",
                    fontSize: "19px",
                    color: colors.text,
                    marginTop: "4px",
                  }}
                >
                  {formatNumber(totalFertilizer)} kg
                </div>
              </div>
            </div>
            <p
              style={{
                fontSize: "10px",
                color: colors.muted,
                margin: "11px 0 0",
              }}
            >
              Calculated using cultivated area × requirement per acre.
            </p>
          </div>

          {error && (
            <div
              style={{
                background: "#f9e9e5",
                color: "#a34e3e",
                borderRadius: "8px",
                padding: "11px 13px",
                fontSize: "12px",
                marginBottom: "15px",
              }}
            >
              {error}
            </div>
          )}

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: "12px",
                border: `1px solid ${colors.border}`,
                borderRadius: "9px",
                background: colors.white,
                color: colors.text,
                cursor: "pointer",
                fontSize: "12px",
                fontWeight: 600,
              }}
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              style={{
                flex: 1,
                padding: "12px",
                border: "none",
                borderRadius: "9px",
                background: colors.forest,
                color: colors.white,
                cursor: saving ? "wait" : "pointer",
                fontSize: "12px",
                fontWeight: 600,
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? "Saving..." : crop ? "Save changes" : "Register crop"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CropsPage() {
  const [crops, setCrops] = useState([]);
  const [farms, setFarms] = useState([]);
  const [seasons, setSeasons] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadData() {
    setLoading(true);
    setError("");

    try {
      const [cropResponse, farmResponse, seasonResponse] = await Promise.all([
        fetch(`${API_URL}/crops`),
        fetch(`${API_URL}/farms`),
        fetch(`${API_URL}/seasons`),
      ]);

      if (!cropResponse.ok || !farmResponse.ok || !seasonResponse.ok) {
        throw new Error("Unable to load crop information from the server.");
      }

      const [cropData, farmData, seasonData] = await Promise.all([
        cropResponse.json(),
        farmResponse.json(),
        seasonResponse.json(),
      ]);

      setCrops(Array.isArray(cropData) ? cropData : cropData.crops || []);
      setFarms(Array.isArray(farmData) ? farmData : farmData.farms || []);
      setSeasons(
        Array.isArray(seasonData) ? seasonData : seasonData.seasons || []
      );
    } catch (err) {
      setError(err.message || "Could not connect to the backend.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const filteredCrops = useMemo(() => {
    const term = search.trim().toLowerCase();

    if (!term) return crops;

    return crops.filter((crop) =>
      [
        crop.crop_name,
        crop.farm_name,
        crop.season_type,
        crop.year,
        crop.growth_stage,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  }, [crops, search]);

  const totalArea = crops.reduce(
    (sum, crop) => sum + Number(crop.cultivated_area || 0),
    0
  );

  const totalWater = crops.reduce(
    (sum, crop) =>
      sum +
      Number(crop.cultivated_area || 0) *
        Number(crop.water_requirement_per_acre || 0),
    0
  );

  const totalFertilizer = crops.reduce(
    (sum, crop) =>
      sum +
      Number(crop.cultivated_area || 0) *
        Number(crop.fertilizer_requirement_per_acre || 0),
    0
  );

  function openAddModal() {
    setSelectedCrop(null);
    setModalOpen(true);
  }

  function openEditModal(crop) {
    setSelectedCrop(crop);
    setModalOpen(true);
  }

  return (
    <div
      style={{
        padding: "30px",
        maxWidth: "1500px",
        margin: "0 auto",
        color: colors.text,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "25px",
        }}
      >
        <div>
          <div
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "1.8px",
              color: colors.muted,
              marginBottom: "9px",
            }}
          >
            CULTIVATION MANAGEMENT
          </div>

          <h1
            style={{
              fontFamily: "Georgia, serif",
              fontWeight: 400,
              fontSize: "34px",
              margin: 0,
              color: colors.text,
            }}
          >
            Crop directory
          </h1>

          <p
            style={{
              fontSize: "13px",
              color: colors.muted,
              marginTop: "9px",
            }}
          >
            Manage cultivated crops, growing seasons and resource requirements.
          </p>
        </div>

        <div style={{ display: "flex", gap: "9px" }}>
          <button
            onClick={loadData}
            title="Refresh crop data"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "7px",
              padding: "11px 13px",
              border: `1px solid ${colors.border}`,
              borderRadius: "9px",
              background: colors.white,
              color: colors.text,
              cursor: "pointer",
              fontSize: "12px",
            }}
          >
            <RefreshCw size={14} />
            Refresh
          </button>

          <button
            onClick={openAddModal}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              padding: "11px 16px",
              border: "none",
              borderRadius: "9px",
              background: colors.forest,
              color: colors.white,
              cursor: "pointer",
              fontSize: "12px",
              fontWeight: 600,
            }}
          >
            <Plus size={16} />
            Add crop
          </button>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: "14px",
          marginBottom: "25px",
        }}
      >
        <StatCard
          icon={Sprout}
          label="Registered crops"
          value={crops.length}
          detail="Across all registered farms"
        />
        <StatCard
          icon={MapPin}
          label="Cultivated area"
          value={`${formatNumber(totalArea)} ac`}
          detail="Total area under cultivation"
        />
        <StatCard
          icon={Droplets}
          label="Required water"
          value={`${formatNumber(totalWater / 1000000)}M L`}
          detail="Combined crop requirement"
        />
        <StatCard
          icon={FlaskConical}
          label="Required fertilizer"
          value={`${formatNumber(totalFertilizer)} kg`}
          detail="Combined crop requirement"
        />
      </div>

      <div
        style={{
          background: colors.white,
          border: `1px solid ${colors.border}`,
          borderRadius: "13px",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "19px 21px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "13px",
            borderBottom: `1px solid ${colors.border}`,
          }}
        >
          <div>
            <div
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "20px",
                color: colors.text,
              }}
            >
              All crops
            </div>
            <div
              style={{
                fontSize: "11px",
                color: colors.muted,
                marginTop: "5px",
              }}
            >
              {filteredCrops.length} of {crops.length} crops
            </div>
          </div>

          <div style={{ position: "relative", width: "250px", maxWidth: "100%" }}>
            <Search
              size={15}
              color={colors.muted}
              style={{
                position: "absolute",
                left: "12px",
                top: "12px",
              }}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search crops, farms, seasons..."
              style={{
                ...inputStyle,
                paddingLeft: "36px",
                fontSize: "11px",
              }}
            />
          </div>
        </div>

        {loading ? (
          <div
            style={{
              padding: "55px 20px",
              textAlign: "center",
              color: colors.muted,
              fontSize: "13px",
            }}
          >
            Loading crop records...
          </div>
        ) : error ? (
          <div style={{ padding: "35px", textAlign: "center" }}>
            <p style={{ color: "#a34e3e", fontSize: "13px" }}>{error}</p>
            <button
              onClick={loadData}
              style={{
                border: "none",
                background: colors.forest,
                color: colors.white,
                borderRadius: "8px",
                padding: "10px 16px",
                cursor: "pointer",
              }}
            >
              Try again
            </button>
          </div>
        ) : filteredCrops.length === 0 ? (
          <div
            style={{
              padding: "55px 20px",
              textAlign: "center",
            }}
          >
            <div
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "50%",
                background: colors.sage,
                color: colors.forest,
                display: "grid",
                placeItems: "center",
                margin: "0 auto 13px",
              }}
            >
              <Sprout size={22} />
            </div>

            <div
              style={{
                fontFamily: "Georgia, serif",
                fontSize: "19px",
                color: colors.text,
              }}
            >
              {search ? "No matching crops" : "No crops registered yet"}
            </div>

            <p
              style={{
                fontSize: "12px",
                color: colors.muted,
                marginTop: "7px",
              }}
            >
              {search
                ? "Try a different search term."
                : "Register your first crop to begin tracking cultivation."}
            </p>

            {!search && (
              <button
                onClick={openAddModal}
                style={{
                  marginTop: "10px",
                  border: "none",
                  background: colors.forest,
                  color: colors.white,
                  borderRadius: "8px",
                  padding: "10px 15px",
                  cursor: "pointer",
                }}
              >
                Add first crop
              </button>
            )}
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                minWidth: "900px",
                textAlign: "left",
              }}
            >
              <thead>
                <tr style={{ background: "#fafaf7" }}>
                  {[
                    "CROP",
                    "FARM & SEASON",
                    "AREA",
                    "RESOURCE REQUIREMENTS",
                    "GROWTH STAGE",
                    "HARVEST",
                    "",
                  ].map((heading) => (
                    <th
                      key={heading}
                      style={{
                        padding: "13px 15px",
                        fontSize: "9px",
                        letterSpacing: "0.8px",
                        color: colors.muted,
                        fontWeight: 700,
                        borderBottom: `1px solid ${colors.border}`,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {filteredCrops.map((crop) => {
                  const stageStyle = getStageColor(crop.growth_stage);

                  const requiredWater =
                    Number(crop.cultivated_area || 0) *
                    Number(crop.water_requirement_per_acre || 0);

                  const requiredFertilizer =
                    Number(crop.cultivated_area || 0) *
                    Number(crop.fertilizer_requirement_per_acre || 0);

                  return (
                    <tr key={crop.crop_id}>
                      <td
                        style={{
                          padding: "16px 15px",
                          borderBottom: `1px solid ${colors.border}`,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "10px",
                          }}
                        >
                          <div
                            style={{
                              width: "34px",
                              height: "34px",
                              borderRadius: "10px",
                              background: colors.sage,
                              color: colors.forest,
                              display: "grid",
                              placeItems: "center",
                              flexShrink: 0,
                            }}
                          >
                            <Leaf size={17} />
                          </div>
                          <div>
                            <div
                              style={{
                                fontSize: "12px",
                                fontWeight: 700,
                                color: colors.text,
                              }}
                            >
                              {crop.crop_name}
                            </div>
                            <div
                              style={{
                                fontSize: "10px",
                                color: colors.muted,
                                marginTop: "4px",
                              }}
                            >
                              Crop #{crop.crop_id}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td
                        style={{
                          padding: "16px 15px",
                          borderBottom: `1px solid ${colors.border}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "11px",
                            fontWeight: 600,
                            color: colors.text,
                          }}
                        >
                          {crop.farm_name || "—"}
                        </div>
                        <div
                          style={{
                            fontSize: "10px",
                            color: colors.muted,
                            marginTop: "5px",
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
                          }}
                        >
                          <CalendarDays size={11} />
                          {crop.season_type
                            ? `${crop.season_type} ${crop.year}`
                            : "No season"}
                        </div>
                      </td>

                      <td
                        style={{
                          padding: "16px 15px",
                          borderBottom: `1px solid ${colors.border}`,
                          fontSize: "12px",
                          color: colors.text,
                          whiteSpace: "nowrap",
                        }}
                      >
                        {formatNumber(crop.cultivated_area)} ac
                      </td>

                      <td
                        style={{
                          padding: "16px 15px",
                          borderBottom: `1px solid ${colors.border}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: "11px",
                            color: colors.text,
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                          }}
                        >
                          <Droplets size={12} color="#7295a1" />
                          {formatNumber(requiredWater)} L
                        </div>
                        <div
                          style={{
                            fontSize: "10px",
                            color: colors.muted,
                            marginTop: "5px",
                          }}
                        >
                          Used: {formatNumber(crop.actual_water_used)} L
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: colors.text,
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                            marginTop: "9px",
                          }}
                        >
                          <FlaskConical size={12} color={colors.gold} />
                          {formatNumber(requiredFertilizer)} kg
                        </div>
                        <div
                          style={{
                            fontSize: "10px",
                            color: colors.muted,
                            marginTop: "5px",
                          }}
                        >
                          Used: {formatNumber(crop.actual_fertilizer_used)} kg
                        </div>
                      </td>

                      <td
                        style={{
                          padding: "16px 15px",
                          borderBottom: `1px solid ${colors.border}`,
                        }}
                      >
                        <span
                          style={{
                            display: "inline-block",
                            padding: "6px 9px",
                            borderRadius: "20px",
                            background: stageStyle.background,
                            color: stageStyle.color,
                            fontSize: "10px",
                            fontWeight: 600,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {formatStage(crop.growth_stage)}
                        </span>
                      </td>

                      <td
                        style={{
                          padding: "16px 15px",
                          borderBottom: `1px solid ${colors.border}`,
                          fontSize: "12px",
                          color: colors.text,
                          whiteSpace: "nowrap",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                          }}
                        >
                          <Wheat size={14} color={colors.gold} />
                          {formatNumber(crop.harvest_quantity)} kg
                        </div>
                      </td>

                      <td
                        style={{
                          padding: "16px 15px",
                          borderBottom: `1px solid ${colors.border}`,
                        }}
                      >
                        <button
                          onClick={() => openEditModal(crop)}
                          title="Edit crop"
                          style={{
                            border: `1px solid ${colors.border}`,
                            background: colors.white,
                            color: colors.forest,
                            width: "32px",
                            height: "32px",
                            borderRadius: "8px",
                            cursor: "pointer",
                            display: "grid",
                            placeItems: "center",
                          }}
                        >
                          <Pencil size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div
        style={{
          marginTop: "17px",
          padding: "14px 16px",
          borderRadius: "10px",
          background: "#eef2e9",
          display: "flex",
          alignItems: "flex-start",
          gap: "10px",
        }}
      >
        <Sprout size={17} color={colors.forest} style={{ flexShrink: 0 }} />
        <p
          style={{
            margin: 0,
            fontSize: "11px",
            color: "#637465",
            lineHeight: 1.6,
          }}
        >
          Resource requirements are calculated from cultivated area and
          per-acre requirements. Actual irrigation, fertilizer usage, growth
          stage and harvest quantities are tracked separately.
        </p>
      </div>

      {modalOpen && (
        <CropModal
          crop={selectedCrop}
          farms={farms}
          seasons={seasons}
          onClose={() => setModalOpen(false)}
          onSaved={loadData}
        />
      )}
    </div>
  );
}
