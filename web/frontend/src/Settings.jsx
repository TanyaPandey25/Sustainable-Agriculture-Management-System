
import { useEffect, useState } from "react";
import {
  UserRound,
  SlidersHorizontal,
  Bell,
  Database,
  Save,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Sprout,
} from "lucide-react";

const API_URL = "http://localhost:5000/api";

const DEFAULT_SETTINGS = {
  managerName: "Farm Manager",
  role: "Administrator",
  waterUnit: "Litres (L)",
  areaUnit: "Acres",
  dateFormat: "DD/MM/YYYY",
  notifications: true,
};

const sectionStyle = {
  background: "#ffffff",
  border: "1px solid #e5e9e2",
  borderRadius: "12px",
  padding: "26px",
  marginBottom: "20px",
};

const labelStyle = {
  display: "block",
  color: "#45645a",
  fontSize: "13px",
  fontWeight: 600,
  marginBottom: "9px",
};

const inputStyle = {
  width: "100%",
  minHeight: "44px",
  boxSizing: "border-box",
  padding: "10px 12px",
  border: "1px solid #d9e0d8",
  borderRadius: "8px",
  background: "#fff",
  color: "#263e34",
  font: "inherit",
};

function SettingsPage() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);
  const [database, setDatabase] = useState(null);
  const [databaseLoading, setDatabaseLoading] = useState(true);
  const [databaseError, setDatabaseError] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("fieldnote-settings");

      if (stored) {
        setSettings({
          ...DEFAULT_SETTINGS,
          ...JSON.parse(stored),
        });
      }
    } catch (error) {
      console.error("Could not load saved settings:", error);
    }

    checkDatabase();
  }, []);

  function updateSetting(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));
    setSaved(false);
  }

  function saveSettings(event) {
    event.preventDefault();

    try {
      localStorage.setItem(
        "fieldnote-settings",
        JSON.stringify(settings)
      );
      setSaved(true);
    } catch (error) {
      console.error("Could not save settings:", error);
      setSaved(false);
    }
  }

  async function checkDatabase() {
    setDatabaseLoading(true);
    setDatabaseError("");

    try {
      const response = await fetch(`${API_URL}/database-status`);

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const result = await response.json();

      if (!result.success) {
        throw new Error(result.message || "Database check failed.");
      }

      setDatabase(result);
    } catch (error) {
      console.error("Database status error:", error);
      setDatabaseError(
        "Could not connect to the backend. Check that the server is running."
      );
      setDatabase(null);
    } finally {
      setDatabaseLoading(false);
    }
  }

  function resetSettings() {
    setSettings(DEFAULT_SETTINGS);
    setSaved(false);
  }

  return (
    <>
      <section className="welcome-section">
        <div>
          <div className="eyebrow">
            <span className="eyebrow-line" />
            APPLICATION CONFIGURATION
          </div>

          <h1>
            Manage your <em>workspace.</em>
          </h1>

          <p>
            Configure your profile, farm preferences and application
            settings.
          </p>
        </div>

        <div className="welcome-actions">
          <span className="preview-label">
            <span className="preview-dot" />
            SETTINGS
          </span>
        </div>
      </section>

      {saved && (
        <div style={{
          padding: "13px 17px",
          marginBottom: "20px",
          borderRadius: "9px",
          background: "#e8f1e9",
          color: "#315e43",
          display: "flex",
          alignItems: "center",
          gap: "9px",
          fontSize: "13px",
        }}>
          <CheckCircle2 size={18} />
          Settings saved successfully on this browser.
        </div>
      )}

      <form onSubmit={saveSettings}>
        <section style={sectionStyle}>
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">ACCOUNT</div>
              <h2>Profile information</h2>
              <p>Manage the profile displayed in your workspace.</p>
            </div>
            <UserRound size={21} className="heading-icon" />
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            marginTop: "24px",
          }}>
            <label>
              <span style={labelStyle}>Display name</span>
              <input
                style={inputStyle}
                value={settings.managerName}
                onChange={(event) =>
                  updateSetting("managerName", event.target.value)
                }
                required
                maxLength={60}
              />
            </label>

            <label>
              <span style={labelStyle}>Role</span>
              <input
                style={{ ...inputStyle, background: "#f5f6f1" }}
                value={settings.role}
                readOnly
              />
            </label>
          </div>
        </section>

        <section style={sectionStyle}>
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">FARM MANAGEMENT</div>
              <h2>Measurement preferences</h2>
              <p>Choose the units used when displaying farm records.</p>
            </div>
            <SlidersHorizontal size={21} className="heading-icon" />
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            marginTop: "24px",
          }}>
            <label>
              <span style={labelStyle}>Water measurement</span>
              <select
                style={inputStyle}
                value={settings.waterUnit}
                onChange={(event) =>
                  updateSetting("waterUnit", event.target.value)
                }
              >
                <option>Litres (L)</option>
                <option>Kilolitres (kL)</option>
              </select>
            </label>

            <label>
              <span style={labelStyle}>Land area</span>
              <select
                style={inputStyle}
                value={settings.areaUnit}
                onChange={(event) =>
                  updateSetting("areaUnit", event.target.value)
                }
              >
                <option>Acres</option>
                <option>Hectares</option>
              </select>
            </label>
          </div>
        </section>

        <section style={sectionStyle}>
          <div className="panel-heading">
            <div>
              <div className="panel-kicker">APPLICATION</div>
              <h2>Display preferences</h2>
              <p>Choose how dates and notifications appear.</p>
            </div>
            <Bell size={21} className="heading-icon" />
          </div>

          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "20px",
            marginTop: "24px",
          }}>
            <label>
              <span style={labelStyle}>Date format</span>
              <select
                style={inputStyle}
                value={settings.dateFormat}
                onChange={(event) =>
                  updateSetting("dateFormat", event.target.value)
                }
              >
                <option>DD/MM/YYYY</option>
                <option>MM/DD/YYYY</option>
                <option>YYYY-MM-DD</option>
              </select>
            </label>

            <div>
              <span style={labelStyle}>Notifications</span>
              <label style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                minHeight: "44px",
                color: "#45645a",
                fontSize: "13px",
                cursor: "pointer",
              }}>
                <input
                  type="checkbox"
                  checked={settings.notifications}
                  onChange={(event) =>
                    updateSetting("notifications", event.target.checked)
                  }
                  style={{ width: "17px", height: "17px" }}
                />
                Enable application notifications
              </label>
            </div>
          </div>
        </section>

        <div style={{
          display: "flex",
          justifyContent: "flex-end",
          gap: "12px",
          marginBottom: "28px",
          flexWrap: "wrap",
        }}>
          <button
            type="button"
            className="secondary-button"
            onClick={resetSettings}
          >
            Reset changes
          </button>

          <button type="submit" className="primary-button">
            <Save size={16} />
            Save settings
          </button>
        </div>
      </form>

      <section style={sectionStyle}>
        <div className="panel-heading">
          <div>
            <div className="panel-kicker">SYSTEM STATUS</div>
            <h2>Database connection</h2>
            <p>Connection information for the agriculture database.</p>
          </div>
          <Database size={21} className="heading-icon" />
        </div>

        <div style={{
          marginTop: "22px",
          padding: "17px",
          borderRadius: "9px",
          background: "#f8f8f3",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "15px",
          flexWrap: "wrap",
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "11px",
          }}>
            {databaseLoading ? (
              <RefreshCw size={19} color="#789984" />
            ) : databaseError ? (
              <AlertCircle size={19} color="#a34f3d" />
            ) : (
              <CheckCircle2 size={19} color="#456b50" />
            )}

            <div>
              <strong style={{
                display: "block",
                color: "#24483a",
                fontSize: "14px",
              }}>
                {databaseLoading
                  ? "Checking connection..."
                  : databaseError
                    ? "Connection unavailable"
                    : "Database connected"}
              </strong>

              <span style={{
                display: "block",
                color: "#7b8980",
                fontSize: "12px",
                marginTop: "4px",
              }}>
                {databaseError || (
                  database
                    ? "Connected to the existing agriculture database."
                    : "Waiting for connection details."
                )}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="secondary-button"
            onClick={checkDatabase}
            disabled={databaseLoading}
          >
            <RefreshCw size={15} />
            Check connection
          </button>
        </div>

        {database && (
          <div style={{
            marginTop: "18px",
            padding: "16px",
            border: "1px solid #e5e9e2",
            borderRadius: "9px",
          }}>
            <div style={{
              color: "#7b8980",
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "1px",
              marginBottom: "8px",
            }}>
              DATABASE DETAILS
            </div>

            <pre style={{
              margin: 0,
              whiteSpace: "pre-wrap",
              overflowWrap: "anywhere",
              color: "#45645a",
              fontSize: "12px",
              lineHeight: 1.7,
              fontFamily: "inherit",
            }}>
              {JSON.stringify(database, null, 2)}
            </pre>
          </div>
        )}
      </section>

      <footer className="dashboard-footer">
        <span>FIELDNOTE · WORKSPACE SETTINGS</span>
        <span>
          <Sprout size={13} style={{ verticalAlign: "middle" }} />{" "}
          SUSTAINABLE AGRICULTURE MANAGEMENT
        </span>
      </footer>
    </>
  );
}

export default SettingsPage;
