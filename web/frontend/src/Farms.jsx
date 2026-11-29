
import { useEffect, useState } from "react";
import {
  Tractor,
  Plus,
  MapPin,
  Pencil,
  X,
  Search,
  RefreshCw,
  Sprout,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

const initialForm = {
  farm_name: "",
  location: "",
  total_area: "",
};

const styles = {
  page: { display: "flex", flexDirection: "column", gap: "24px" },
  heading: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-end",
    flexWrap: "wrap",
    gap: "16px",
  },
  eyebrow: {
    color: "#879187",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1.5px",
    marginBottom: "9px",
  },
  title: {
    color: "#203d32",
    fontFamily: "Georgia, serif",
    fontSize: "34px",
    fontWeight: 400,
    margin: 0,
  },
  subtitle: { color: "#7b8980", fontSize: "14px", marginTop: "9px" },
  button: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "8px",
    background: "#234d3c",
    color: "#fff",
    border: 0,
    borderRadius: "7px",
    padding: "12px 17px",
    fontSize: "13px",
    fontWeight: 600,
    cursor: "pointer",
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
    gap: "15px",
  },
  summaryCard: {
    background: "#fff",
    border: "1px solid #e9e9e1",
    borderRadius: "10px",
    padding: "20px",
  },
  summaryLabel: {
    color: "#879187",
    fontSize: "11px",
    fontWeight: 700,
    letterSpacing: "1px",
  },
  summaryValue: {
    color: "#234536",
    fontFamily: "Georgia, serif",
    fontSize: "30px",
    marginTop: "9px",
  },
  panel: {
    background: "#fff",
    border: "1px solid #e9e9e1",
    borderRadius: "10px",
    overflow: "hidden",
  },
  panelTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
    padding: "20px 22px",
    borderBottom: "1px solid #eeeeea",
  },
  search: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    background: "#f7f7f2",
    border: "1px solid #e8e9e1",
    borderRadius: "7px",
    padding: "9px 12px",
    minWidth: "220px",
  },
  searchInput: {
    border: 0,
    outline: 0,
    background: "transparent",
    width: "100%",
    color: "#30483c",
    fontSize: "13px",
  },
  tableScroll: { overflowX: "auto" },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    minWidth: "650px",
    textAlign: "left",
  },
  th: {
    padding: "14px 20px",
    color: "#879187",
    fontSize: "10px",
    letterSpacing: "1px",
    fontWeight: 700,
    background: "#fbfbf8",
  },
  td: {
    padding: "17px 20px",
    borderTop: "1px solid #f0f0eb",
    color: "#56665c",
    fontSize: "13px",
  },
  farmName: { color: "#294738", fontWeight: 650, fontSize: "14px" },
  muted: { color: "#929b92", fontSize: "12px", marginTop: "4px" },
  iconBox: {
    width: "37px",
    height: "37px",
    borderRadius: "8px",
    background: "#edf2e9",
    color: "#456b50",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  actionButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "6px",
    border: "1px solid #e5e9e1",
    borderRadius: "6px",
    background: "#fff",
    color: "#46624f",
    padding: "8px 10px",
    fontSize: "12px",
    cursor: "pointer",
  },
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(22, 38, 30, 0.48)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "18px",
    zIndex: 1000,
  },
  modal: {
    width: "100%",
    maxWidth: "490px",
    background: "#fff",
    borderRadius: "12px",
    padding: "26px",
    boxShadow: "0 20px 70px rgba(0,0,0,.18)",
  },
  fieldLabel: {
    display: "block",
    color: "#53665a",
    fontSize: "12px",
    fontWeight: 650,
    marginBottom: "7px",
  },
  field: {
    width: "100%",
    boxSizing: "border-box",
    border: "1px solid #dfe5dc",
    borderRadius: "7px",
    padding: "12px",
    color: "#30483c",
    background: "#fff",
    outlineColor: "#73977d",
    fontSize: "14px",
  },
};

function FarmsPage() {
  const [farms, setFarms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  async function loadFarms() {
    setLoading(true);
    setLoadError("");

    try {
      const response = await fetch(`${API_URL}/farms`);
      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not load farms.");
      }

      setFarms(result.farms || []);
    } catch (error) {
      console.error("Load farms error:", error);
      setLoadError(
        "Could not connect to the farm database. Check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFarms();
  }, []);

  function openAddForm() {
    setEditingFarm(null);
    setForm(initialForm);
    setFormError("");
    setNotice("");
    setModalOpen(true);
  }

  function openEditForm(farm) {
    setEditingFarm(farm);
    setForm({
      farm_name: farm.farm_name,
      location: farm.location,
      total_area: String(farm.total_area),
    });
    setFormError("");
    setNotice("");
    setModalOpen(true);
  }

  function closeForm() {
    if (saving) return;
    setModalOpen(false);
    setEditingFarm(null);
    setForm(initialForm);
    setFormError("");
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setNotice("");

    const farmName = form.farm_name.trim();
    const location = form.location.trim();
    const area = Number(form.total_area);

    if (!farmName || !location || !form.total_area.trim()) {
      setFormError("Please complete all three fields.");
      return;
    }

    if (!Number.isFinite(area) || area <= 0) {
      setFormError("Farm area must be a number greater than zero.");
      return;
    }

    const payload = {
      farm_name: farmName,
      location,
      total_area: area,
    };

    const isEditing = Boolean(editingFarm);
    const url = isEditing
      ? `${API_URL}/farms/${editingFarm.farm_id}`
      : `${API_URL}/farms`;

    setSaving(true);

    try {
      const response = await fetch(url, {
        method: isEditing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "The farm could not be saved.");
      }

      setModalOpen(false);
      setEditingFarm(null);
      setForm(initialForm);
      setNotice(
        isEditing
          ? "Farm details updated successfully."
          : "New farm added successfully."
      );

      await loadFarms();
    } catch (error) {
      console.error("Save farm error:", error);
      setFormError(error.message || "Could not save farm details.");
    } finally {
      setSaving(false);
    }
  }

  const filteredFarms = farms.filter((farm) => {
    const search = searchTerm.toLowerCase();

    return (
      String(farm.farm_name).toLowerCase().includes(search) ||
      String(farm.location).toLowerCase().includes(search)
    );
  });

  const totalArea = farms.reduce(
    (total, farm) => total + Number(farm.total_area || 0),
    0
  );

  const cultivatedArea = farms.reduce(
    (total, farm) => total + Number(farm.cultivated_area || 0),
    0
  );

  return (
    <div style={styles.page}>
      <section style={styles.heading}>
        <div>
          <div style={styles.eyebrow}>FARM MANAGEMENT</div>
          <h1 style={styles.title}>Your farms</h1>
          <p style={styles.subtitle}>
            Manage registered farms, locations and available land.
          </p>
        </div>

        <button style={styles.button} onClick={openAddForm}>
          <Plus size={17} />
          Add a farm
        </button>
      </section>

      {notice && (
        <div
          role="status"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "9px",
            color: "#356348",
            background: "#edf5ed",
            border: "1px solid #d9e9d9",
            borderRadius: "8px",
            padding: "12px 15px",
            fontSize: "13px",
          }}
        >
          <CheckCircle2 size={17} />
          {notice}
          <button
            onClick={() => setNotice("")}
            style={{ marginLeft: "auto", border: 0, background: "none", cursor: "pointer", color: "inherit" }}
            aria-label="Dismiss message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <section style={styles.summaryGrid}>
        <article style={styles.summaryCard}>
          <div style={styles.summaryLabel}>REGISTERED FARMS</div>
          <div style={styles.summaryValue}>{farms.length}</div>
          <div style={styles.muted}>Total farm records</div>
        </article>

        <article style={styles.summaryCard}>
          <div style={styles.summaryLabel}>TOTAL LAND AREA</div>
          <div style={styles.summaryValue}>
            {totalArea.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
            <span style={{ fontSize: "14px", marginLeft: "6px" }}>acres</span>
          </div>
          <div style={styles.muted}>Combined registered area</div>
        </article>

        <article style={styles.summaryCard}>
          <div style={styles.summaryLabel}>CULTIVATED AREA</div>
          <div style={styles.summaryValue}>
            {cultivatedArea.toLocaleString("en-IN", {
              maximumFractionDigits: 2,
            })}
            <span style={{ fontSize: "14px", marginLeft: "6px" }}>acres</span>
          </div>
          <div style={styles.muted}>Area currently assigned to crops</div>
        </article>
      </section>

      <section style={styles.panel}>
        <div style={styles.panelTop}>
          <div>
            <div style={styles.eyebrow}>FARM DIRECTORY</div>
            <strong style={{ color: "#294738", fontSize: "16px" }}>
              Registered farm records
            </strong>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "9px" }}>
            <div style={styles.search}>
              <Search size={16} color="#89958a" />
              <input
                style={styles.searchInput}
                placeholder="Search farms or locations..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
              />
            </div>

            <button
              style={styles.actionButton}
              onClick={loadFarms}
              disabled={loading}
              aria-label="Refresh farms"
              title="Refresh farms"
            >
              <RefreshCw size={15} />
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ padding: "45px 20px", textAlign: "center", color: "#829084" }}>
            <RefreshCw size={22} />
            <p>Loading farm records...</p>
          </div>
        ) : loadError ? (
          <div style={{ padding: "40px 20px", textAlign: "center" }}>
            <AlertCircle size={25} color="#a34f3d" />
            <p style={{ color: "#8a5b50" }}>{loadError}</p>
            <button style={styles.actionButton} onClick={loadFarms}>
              Try again
            </button>
          </div>
        ) : (
          <div style={styles.tableScroll}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>FARM</th>
                  <th style={styles.th}>LOCATION</th>
                  <th style={styles.th}>TOTAL AREA</th>
                  <th style={styles.th}>CROPS</th>
                  <th style={styles.th}>CULTIVATED</th>
                  <th style={styles.th}>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredFarms.map((farm) => (
                  <tr key={farm.farm_id}>
                    <td style={styles.td}>
                      <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
                        <div style={styles.iconBox}>
                          <Tractor size={18} />
                        </div>
                        <div>
                          <div style={styles.farmName}>{farm.farm_name}</div>
                          <div style={styles.muted}>Farm ID · {farm.farm_id}</div>
                        </div>
                      </div>
                    </td>

                    <td style={styles.td}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <MapPin size={14} color="#829184" />
                        {farm.location}
                      </span>
                    </td>

                    <td style={styles.td}>
                      {Number(farm.total_area).toLocaleString("en-IN")} acres
                    </td>

                    <td style={styles.td}>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                        <Sprout size={14} color="#739477" />
                        {farm.crop_count}
                      </span>
                    </td>

                    <td style={styles.td}>
                      {Number(farm.cultivated_area).toLocaleString("en-IN")} acres
                    </td>

                    <td style={styles.td}>
                      <button
                        style={styles.actionButton}
                        onClick={() => openEditForm(farm)}
                      >
                        <Pencil size={13} />
                        Edit
                      </button>
                    </td>
                  </tr>
                ))}

                {filteredFarms.length === 0 && (
                  <tr>
                    <td colSpan="6" style={{ ...styles.td, textAlign: "center", padding: "40px" }}>
                      {farms.length === 0
                        ? "No farms have been registered yet. Add your first farm."
                        : "No farms match your search."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !loadError && (
          <div
            style={{
              padding: "14px 20px",
              borderTop: "1px solid #eeeeea",
              color: "#89938a",
              fontSize: "12px",
            }}
          >
            Showing {filteredFarms.length} of {farms.length} farm records
          </div>
        )}
      </section>

      {modalOpen && (
        <div style={styles.overlay} onMouseDown={(event) => {
          if (event.target === event.currentTarget) closeForm();
        }}>
          <section
            style={styles.modal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="farm-form-title"
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "22px",
              }}
            >
              <div>
                <div style={styles.eyebrow}>
                  {editingFarm ? "UPDATE FARM RECORD" : "NEW FARM RECORD"}
                </div>
                <h2
                  id="farm-form-title"
                  style={{
                    fontFamily: "Georgia, serif",
                    fontSize: "25px",
                    fontWeight: 400,
                    color: "#294738",
                    margin: 0,
                  }}
                >
                  {editingFarm ? "Edit farm details" : "Add a farm"}
                </h2>
              </div>

              <button
                onClick={closeForm}
                disabled={saving}
                aria-label="Close form"
                style={{
                  border: 0,
                  background: "#f2f4ef",
                  borderRadius: "50%",
                  width: "33px",
                  height: "33px",
                  display: "grid",
                  placeItems: "center",
                  cursor: "pointer",
                  color: "#52665a",
                }}
              >
                <X size={17} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: "17px" }}>
                <label style={styles.fieldLabel} htmlFor="farm_name">
                  Farm name
                </label>
                <input
                  id="farm_name"
                  name="farm_name"
                  style={styles.field}
                  placeholder="e.g. Green Valley Farm"
                  value={form.farm_name}
                  onChange={updateField}
                  maxLength={100}
                  required
                />
              </div>

              <div style={{ marginBottom: "17px" }}>
                <label style={styles.fieldLabel} htmlFor="location">
                  Location
                </label>
                <input
                  id="location"
                  name="location"
                  style={styles.field}
                  placeholder="e.g. Bengaluru"
                  value={form.location}
                  onChange={updateField}
                  maxLength={100}
                  required
                />
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={styles.fieldLabel} htmlFor="total_area">
                  Total land area (acres)
                </label>
                <input
                  id="total_area"
                  name="total_area"
                  type="number"
                  min="0.01"
                  step="0.01"
                  style={styles.field}
                  placeholder="e.g. 5"
                  value={form.total_area}
                  onChange={updateField}
                  required
                />
              </div>

              {formError && (
                <div
                  role="alert"
                  style={{
                    display: "flex",
                    gap: "8px",
                    alignItems: "flex-start",
                    color: "#a34f3d",
                    background: "#fbf0ed",
                    borderRadius: "7px",
                    padding: "11px",
                    fontSize: "12px",
                    marginBottom: "16px",
                  }}
                >
                  <AlertCircle size={16} />
                  {formError}
                </div>
              )}

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "9px" }}>
                <button
                  type="button"
                  onClick={closeForm}
                  disabled={saving}
                  style={{
                    ...styles.actionButton,
                    padding: "11px 15px",
                  }}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  style={{
                    ...styles.button,
                    opacity: saving ? 0.7 : 1,
                  }}
                >
                  {saving
                    ? "Saving..."
                    : editingFarm
                      ? "Save changes"
                      : "Add farm"}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default FarmsPage;
