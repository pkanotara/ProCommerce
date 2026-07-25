import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

/* ─── SVG Icons ─── */
const EyeIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
);
const EyeOffIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>
);
const ShoppingBagIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 01-8 0"/></svg>
);
const StoreIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
);

/* ─── Inline SVG Illustration ─── */
const HeroIllustration = () => (
  <svg viewBox="0 0 500 400" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: "80%", maxWidth: "420px", opacity: 0.4 }}>
    <rect x="120" y="80" width="80" height="80" rx="12" fill="#3B82F6" opacity="0.5" transform="rotate(15 160 120)"/>
    <rect x="280" y="60" width="100" height="100" rx="16" fill="#60A5FA" opacity="0.35" transform="rotate(-10 330 110)"/>
    <circle cx="200" cy="260" r="50" fill="#1E3A8A" opacity="0.4"/>
    <rect x="320" y="220" width="70" height="70" rx="10" fill="#93C5FD" opacity="0.3" transform="rotate(25 355 255)"/>
    <circle cx="140" cy="180" r="30" fill="#BFDBFE" opacity="0.5"/>
    <rect x="60" y="280" width="60" height="60" rx="14" fill="#3B82F6" opacity="0.25" transform="rotate(-20 90 310)"/>
    <circle cx="380" cy="170" r="25" fill="#DBEAFE" opacity="0.6"/>
    <rect x="220" y="150" width="50" height="50" rx="8" fill="#1E40AF" opacity="0.3" transform="rotate(35 245 175)"/>
  </svg>
);


const Register = () => {
  const [regRole, setRegRole] = useState("buyer"); // buyer | seller
  const [form, setForm] = useState({ name: "", storeName: "", email: "", password: "", confirmPassword: "" });
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const role = regRole === "seller" ? "salesperson" : "user";
      const userObj = await register(form.name, form.email, form.password, role);
      const resultRole = (userObj?.role || "user").toLowerCase();
      if (resultRole === "salesperson") navigate("/sales-dashboard", { replace: true });
      else if (resultRole === "admin") navigate("/admin-dashboard", { replace: true });
      else navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = (field) => ({
    width: "100%",
    height: "50px",
    padding: "0 16px",
    fontSize: "15px",
    fontFamily: "'Inter', sans-serif",
    fontWeight: 400,
    border: focusedField === field ? "1.5px solid #1E3A8A" : "1.5px solid #E2E8F0",
    borderRadius: "12px",
    background: focusedField === field ? "#fff" : "#F8FAFC",
    color: "#0F172A",
    outline: "none",
    transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    boxSizing: "border-box",
    boxShadow: focusedField === field ? "0 0 0 3px rgba(30,58,138,0.06)" : "none",
  });

  const labelStyle = {
    display: "block",
    fontSize: "11.5px",
    fontWeight: 600,
    color: "#374151",
    marginBottom: "8px",
    letterSpacing: "0.06em",
    fontFamily: "'JetBrains Mono','Inter',monospace",
    textTransform: "uppercase",
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        @keyframes auth-spin { to { transform: rotate(360deg); } }
        @keyframes auth-fadeUp { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:translateY(0); } }
        .auth-card-anim { animation: auth-fadeUp 0.55s cubic-bezier(0.16,1,0.3,1); }
        .auth-cta:hover:not(:disabled) { background:#1D4ED8 !important; box-shadow:0 6px 20px rgba(30,58,138,0.22) !important; transform:translateY(-1px); }
        .auth-cta:active:not(:disabled) { transform:scale(0.985) translateY(0); }
        .auth-input:hover:not(:focus) { border-color:#CBD5E1 !important; }
        .auth-link:hover { text-decoration:underline; }
        .auth-toggle-link:hover { color:#475569 !important; }
        @media (max-width: 960px) { .auth-hero { display:none !important; } .auth-right { padding:32px 20px !important; } }
      `}</style>

      <div style={{ display:"flex", minHeight:"100vh", fontFamily:"'Inter',sans-serif", background:"#F9FAFB" }}>
        {/* ── Left Hero ── */}
        <div className="auth-hero" style={{
          flex:"0 0 46%", background:"linear-gradient(160deg, #0F172A 0%, #1E3A8A 50%, #3B82F6 100%)",
          display:"flex", flexDirection:"column", justifyContent:"flex-end", padding:"56px",
          position:"relative", overflow:"hidden",
        }}>
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", pointerEvents:"none" }}>
            <HeroIllustration />
          </div>
          <div style={{ position:"absolute", inset:0, background:"linear-gradient(180deg, transparent 25%, rgba(15,23,42,0.88) 100%)", pointerEvents:"none" }} />
          <div style={{ position:"relative", zIndex:2 }}>
            <h1 style={{ fontSize:"44px", fontWeight:700, lineHeight:1.12, letterSpacing:"-0.03em", color:"#fff", marginBottom:"16px" }}>
              Start building<br/>your store.
            </h1>
            <p style={{ fontSize:"15px", fontWeight:400, lineHeight:1.65, color:"rgba(255,255,255,0.65)", maxWidth:"420px" }}>
              Join thousands of sellers and buyers on the ProCommerce platform. Built for scale, designed for trust.
            </p>
            <div style={{ display:"flex", gap:"10px", marginTop:"32px", flexWrap:"wrap" }}>
              {["Free to Start","Secure Payments","Multi-Role Access"].map(b => (
                <span key={b} style={{
                  display:"inline-flex", alignItems:"center", gap:"7px",
                  background:"rgba(255,255,255,0.07)", backdropFilter:"blur(12px)",
                  border:"1px solid rgba(255,255,255,0.1)", borderRadius:"9999px",
                  padding:"7px 15px", fontSize:"11px", fontWeight:600, color:"rgba(255,255,255,0.8)",
                  letterSpacing:"0.02em",
                }}>
                  <span style={{ width:"5px", height:"5px", borderRadius:"50%", background:"#34D399" }} />
                  {b}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* ── Right Auth ── */}
        <div className="auth-right" style={{ flex:1, display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 32px", overflowY:"auto" }}>
          <div style={{ width:"100%", maxWidth:"560px" }}>
            <div className="auth-card-anim" style={{
              background:"#FFFFFF", borderRadius:"22px",
              boxShadow:"0 1px 3px rgba(0,0,0,0.04), 0 8px 40px rgba(0,0,0,0.03)",
              padding:"44px 48px 40px", border:"1px solid rgba(226,232,240,0.5)",
            }}>
              {/* Logo */}
              <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"36px" }}>
                <div style={{
                  width:"38px", height:"38px", borderRadius:"10px", background:"#0F172A",
                  color:"#fff", fontWeight:800, fontSize:"16px",
                  display:"flex", alignItems:"center", justifyContent:"center",
                }}>P</div>
                <span style={{ fontWeight:800, fontSize:"18px", color:"#0F172A", letterSpacing:"-0.02em" }}>
                  Pro<span style={{ color:"#1E3A8A" }}>Commerce</span>
                </span>
              </div>

              {/* Mode Toggle */}
              <div style={{
                display:"flex", background:"#F1F5F9", borderRadius:"12px", padding:"4px",
                marginBottom:"36px", gap:"4px",
              }}>
                <Link to="/login" className="auth-toggle-link" style={{
                  flex:1, padding:"11px 0", fontSize:"14px", fontWeight:600, textAlign:"center",
                  borderRadius:"9px", border:"none", cursor:"pointer",
                  background:"transparent", color:"#94A3B8", textDecoration:"none",
                  display:"flex", alignItems:"center", justifyContent:"center",
                }}>Sign In</Link>
                <button style={{
                  flex:1, padding:"11px 0", fontSize:"14px", fontWeight:600, textAlign:"center",
                  borderRadius:"9px", border:"none", cursor:"default",
                  background:"#FFFFFF", color:"#0F172A", boxShadow:"0 1px 3px rgba(0,0,0,0.06)",
                }}>Create Account</button>
              </div>

              {/* Heading */}
              <h2 style={{ fontSize:"26px", fontWeight:700, color:"#0F172A", letterSpacing:"-0.025em", marginBottom:"6px" }}>
                Create your account
              </h2>
              <p style={{ fontSize:"14px", color:"#64748B", marginBottom:"28px", fontWeight:400, lineHeight:1.5 }}>
                Choose an account type to get started
              </p>

              {/* ── Segmented Role Selector (Buyer / Sales Person only) ── */}
              <div style={{
                display:"flex", background:"#F1F5F9", borderRadius:"14px", padding:"5px",
                marginBottom:"32px", gap:"4px",
              }}>
                {[
                  { key: "buyer", label: "Buyer", icon: <ShoppingBagIcon /> },
                  { key: "seller", label: "Sales Person", icon: <StoreIcon /> },
                ].map(t => {
                  const active = regRole === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => { setRegRole(t.key); setError(""); }}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "8px",
                        padding: "14px 0",
                        fontSize: "14px",
                        fontWeight: 600,
                        fontFamily: "'Inter',sans-serif",
                        borderRadius: "10px",
                        border: "none",
                        cursor: "pointer",
                        transition: "all 0.25s cubic-bezier(0.4, 0, 0.2, 1)",
                        background: active ? "#FFFFFF" : "transparent",
                        color: active ? "#0F172A" : "#94A3B8",
                        boxShadow: active ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                      }}
                    >
                      <span style={{ color: active ? "#1E3A8A" : "#94A3B8", display:"flex", transition:"color 0.2s" }}>
                        {t.icon}
                      </span>
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {/* Error */}
              {error && (
                <div style={{
                  background:"#FEF2F2", border:"1px solid #FECACA", color:"#991B1B",
                  fontSize:"13px", fontWeight:500, padding:"12px 16px", borderRadius:"12px",
                  marginBottom:"20px", display:"flex", alignItems:"center", gap:"10px",
                }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#DC2626" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
                  {error}
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit}>
                {/* Full Name */}
                <div style={{ marginBottom:"22px" }}>
                  <label htmlFor="reg-name" style={labelStyle}>Full Name</label>
                  <input
                    className="auth-input"
                    id="reg-name"
                    name="name"
                    placeholder="e.g. Rahul Sharma"
                    value={form.name}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                    style={inputStyle("name")}
                    required
                    autoComplete="name"
                  />
                </div>

                {/* Store Name (seller only) */}
                {regRole === "seller" && (
                  <div style={{ marginBottom:"22px" }}>
                    <label htmlFor="reg-store" style={labelStyle}>Store Name</label>
                    <input
                      className="auth-input"
                      id="reg-store"
                      name="storeName"
                      placeholder="e.g. Urban Gadgets Co."
                      value={form.storeName}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("store")}
                      onBlur={() => setFocusedField(null)}
                      style={inputStyle("store")}
                      required
                      autoComplete="organization"
                    />
                  </div>
                )}

                {/* Email */}
                <div style={{ marginBottom:"22px" }}>
                  <label htmlFor="reg-email" style={labelStyle}>Email Address</label>
                  <input
                    className="auth-input"
                    id="reg-email"
                    name="email"
                    type="email"
                    placeholder="you@company.com"
                    value={form.email}
                    onChange={handleChange}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    style={inputStyle("email")}
                    required
                    autoComplete="email"
                  />
                </div>

                {/* Password */}
                <div style={{ marginBottom:"22px" }}>
                  <label htmlFor="reg-password" style={labelStyle}>Password</label>
                  <div style={{ position:"relative" }}>
                    <input
                      className="auth-input"
                      id="reg-password"
                      name="password"
                      type={showPwd ? "text" : "password"}
                      placeholder="Minimum 6 characters"
                      value={form.password}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("password")}
                      onBlur={() => setFocusedField(null)}
                      style={{ ...inputStyle("password"), paddingRight:"48px" }}
                      required
                      minLength={6}
                      autoComplete="new-password"
                    />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} tabIndex={-1} style={{
                      position:"absolute", right:"14px", top:"50%", transform:"translateY(-50%)",
                      background:"none", border:"none", cursor:"pointer", color:"#94A3B8",
                      padding:"2px", display:"flex", transition:"color 0.15s",
                    }}>
                      {showPwd ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div style={{ marginBottom:"10px" }}>
                  <label htmlFor="reg-confirm" style={labelStyle}>Confirm Password</label>
                  <div style={{ position:"relative" }}>
                    <input
                      className="auth-input"
                      id="reg-confirm"
                      name="confirmPassword"
                      type={showConfirm ? "text" : "password"}
                      placeholder="Re-enter your password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      onFocus={() => setFocusedField("confirm")}
                      onBlur={() => setFocusedField(null)}
                      style={{ ...inputStyle("confirm"), paddingRight:"48px" }}
                      required
                      minLength={6}
                      autoComplete="new-password"
                    />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} tabIndex={-1} style={{
                      position:"absolute", right:"14px", top:"50%", transform:"translateY(-50%)",
                      background:"none", border:"none", cursor:"pointer", color:"#94A3B8",
                      padding:"2px", display:"flex", transition:"color 0.15s",
                    }}>
                      {showConfirm ? <EyeOffIcon /> : <EyeIcon />}
                    </button>
                  </div>
                </div>

                <button
                  className="auth-cta"
                  type="submit"
                  disabled={loading}
                  id="btn-register"
                  style={{
                    width:"100%", height:"50px", fontSize:"15px", fontWeight:600,
                    fontFamily:"'Inter',sans-serif", color:"#fff",
                    background: loading ? "#475569" : "#1E3A8A", border:"none", borderRadius:"12px",
                    cursor: loading ? "not-allowed" : "pointer",
                    transition:"all 0.2s cubic-bezier(0.4,0,0.2,1)",
                    display:"flex", alignItems:"center", justifyContent:"center", gap:"8px",
                    marginTop:"22px",
                    boxShadow:"0 2px 10px rgba(30,58,138,0.16)",
                  }}
                >
                  {loading ? (
                    <>
                      <span style={{
                        width:"18px", height:"18px", border:"2px solid rgba(255,255,255,0.3)",
                        borderTop:"2px solid #fff", borderRadius:"50%", animation:"auth-spin 0.6s linear infinite",
                      }} />
                      Creating Account…
                    </>
                  ) : (
                    regRole === "seller" ? "Create Seller Account" : "Create Buyer Account"
                  )}
                </button>
              </form>

              {/* Bottom */}
              <p style={{ textAlign:"center", marginTop:"28px", fontSize:"14px", color:"#64748B" }}>
                Already have an account?
                <Link to="/login" className="auth-link" style={{
                  color:"#1E3A8A", fontWeight:700, textDecoration:"none", marginLeft:"5px",
                }}>Sign In</Link>
              </p>
            </div>

            {/* Trust */}
            <div style={{ display:"flex", justifyContent:"center", gap:"24px", marginTop:"28px", flexWrap:"wrap" }}>
              {["256-bit SSL","SOC 2 Compliant","GDPR Ready"].map(t => (
                <span key={t} style={{
                  display:"flex", alignItems:"center", gap:"6px",
                  fontSize:"11px", fontWeight:500, color:"#94A3B8", letterSpacing:"0.02em",
                }}>
                  <span style={{ width:"5px", height:"5px", borderRadius:"50%", background:"#22C55E" }} />
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Register;
