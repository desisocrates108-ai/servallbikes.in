import React, { useEffect, useMemo, useState, useRef } from "react";
import { Routes, Route, NavLink, useNavigate, Navigate, Link } from "react-router-dom";
import { LayoutDashboard, Bike, Newspaper, MapPin, Video, Inbox, Settings as SettingsIcon, Plus, Pencil, Trash2, Download, LogOut, X, Check, FileText, Instagram, ShieldCheck, RefreshCw, Mail, Eye, Search } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useSettings } from "@/contexts/SettingsContext";
import api, { formatPrice, uploadFile, resolveAsset } from "@/lib/api";
import { toast } from "sonner";

/* ===== Sidebar ===== */
const Sidebar = () => {
    const { logout } = useAuth();
    const nav = useNavigate();
    const cls = ({ isActive }) =>
        `flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors
            ${isActive ? "bg-[#ED1C24] text-white" : "text-[#0f0f12] hover:bg-[#fff5f5] hover:text-[#ED1C24]"}`;

    return (
        <aside className="w-64 bg-white border-r border-[#e5e7eb] min-h-screen p-5 flex flex-col">
            <Link to="/" className="flex items-center gap-2 mb-8">
                <div className="w-9 h-9 rounded-lg bg-[#ED1C24] flex items-center justify-center text-white font-display font-black">S</div>
                <div>
                    <p className="font-display font-bold leading-tight">SERVALL</p>
                    <p className="text-[10px] text-[#7a7a84] uppercase tracking-widest">Admin Panel</p>
                </div>
            </Link>
            <nav className="flex flex-col gap-1">
                <NavLink to="/auth/secure-gate" end className={cls} data-testid="admin-nav-dashboard"><LayoutDashboard size={16} /> Dashboard</NavLink>
                <NavLink to="/auth/secure-gate/bikes" className={cls} data-testid="admin-nav-bikes"><Bike size={16} /> Manage Bikes</NavLink>
                <NavLink to="/auth/secure-gate/news" className={cls} data-testid="admin-nav-news"><Newspaper size={16} /> Manage News</NavLink>
                <NavLink to="/auth/secure-gate/dealers" className={cls} data-testid="admin-nav-dealers"><MapPin size={16} /> Manage Branches</NavLink>
                <NavLink to="/auth/secure-gate/videos" className={cls} data-testid="admin-nav-videos"><Video size={16} /> Manage Videos</NavLink>
                <NavLink to="/auth/secure-gate/youtube" className={cls} data-testid="admin-nav-youtube"><Video size={16} /> YouTube Hub</NavLink>
                <NavLink to="/auth/secure-gate/messages" className={cls} data-testid="admin-nav-messages"><Mail size={16} /> Contact Messages</NavLink>
                <NavLink to="/auth/secure-gate/cms" className={cls} data-testid="admin-nav-cms"><FileText size={16} /> Site CMS</NavLink>
                <NavLink to="/auth/secure-gate/instagram" className={cls} data-testid="admin-nav-instagram"><Instagram size={16} /> Instagram API</NavLink>
                <NavLink to="/auth/secure-gate/leads" className={cls} data-testid="admin-nav-leads"><Inbox size={16} /> Leads</NavLink>
                <NavLink to="/auth/secure-gate/settings" className={cls} data-testid="admin-nav-settings"><SettingsIcon size={16} /> Settings</NavLink>
            </nav>
            <div className="mt-auto pt-5 border-t border-[#e5e7eb]">
                <button onClick={() => { logout(); nav("/"); }} className="flex items-center gap-2 text-sm text-[#ED1C24] font-semibold" data-testid="admin-logout">
                    <LogOut size={14} /> Logout
                </button>
            </div>
        </aside>
    );
};

/* ===== Dashboard ===== */
const Dashboard = () => {
    const [stats, setStats] = useState(null);
    useEffect(() => { api.get("/admin/stats").then(r => setStats(r.data)); }, []);
    if (!stats) return <p className="text-[#7a7a84]">Loading…</p>;
    const cards = [
        { label: "Total Bikes", value: stats.total_bikes, color: "from-[#ED1C24] to-[#C0151B]" },
        { label: "Featured", value: stats.featured_bikes, color: "from-[#0f0f12] to-[#2a2a2e]" },
        { label: "Upcoming", value: stats.upcoming_bikes, color: "from-[#10B981] to-[#0e9d6e]" },
        { label: "News Articles", value: stats.total_news, color: "from-[#F59E0B] to-[#d18602]" },
        { label: "Branches", value: stats.total_dealers, color: "from-[#3B82F6] to-[#2563EB]" },
        { label: "Videos", value: stats.total_videos, color: "from-[#8B5CF6] to-[#6D28D9]" },
        { label: "Leads", value: stats.total_leads, color: "from-[#EC4899] to-[#BE185D]" },
        { label: "Users", value: stats.total_users, color: "from-[#0f0f12] to-[#4a4a52]" },
    ];
    return (
        <div data-testid="admin-dashboard">
            <h1 className="font-display font-bold text-3xl mb-6">Dashboard</h1>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {cards.map(c => (
                    <div key={c.label} className={`rounded-2xl p-5 text-white bg-gradient-to-br ${c.color}`}>
                        <p className="text-xs uppercase font-display font-bold tracking-wider opacity-80">{c.label}</p>
                        <p className="font-display font-black text-4xl mt-2" data-testid={`stat-${c.label.replace(/\s/g, '-').toLowerCase()}`}>{c.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

/* ===== Reusable Modal ===== */
const Modal = ({ open, onClose, title, children, wide }) => {
    if (!open) return null;
    return (
        <div onClick={onClose} className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
            <div onClick={(e) => e.stopPropagation()} className={`bg-white rounded-2xl w-full ${wide ? "max-w-3xl" : "max-w-xl"} max-h-[90vh] overflow-y-auto`}>
                <div className="flex items-center justify-between p-5 border-b border-[#e5e7eb] sticky top-0 bg-white">
                    <h3 className="font-display font-bold text-lg">{title}</h3>
                    <button onClick={onClose} className="p-1 hover:bg-[#fafafa] rounded"><X size={18} /></button>
                </div>
                <div className="p-5">{children}</div>
            </div>
        </div>
    );
};

const TextField = ({ label, value, onChange, type = "text", ...rest }) => (
    <div>
        <label className="label">{label}</label>
        <input type={type} className="input" value={value ?? ""} onChange={(e) => onChange(type === "number" ? (parseFloat(e.target.value) || 0) : e.target.value)} {...rest} />
    </div>
);

const Toggle = ({ label, checked, onChange }) => (
    <label className="flex items-center justify-between p-3 rounded-lg border border-[#e5e7eb] cursor-pointer">
        <span className="text-sm font-medium">{label}</span>
        <button type="button" onClick={() => onChange(!checked)} className={`w-10 h-6 rounded-full transition-colors ${checked ? "bg-[#ED1C24]" : "bg-[#e5e7eb]"}`}>
            <span className={`block w-5 h-5 rounded-full bg-white transition-transform translate-y-0.5 ${checked ? "translate-x-[18px]" : "translate-x-0.5"}`} />
        </button>
    </label>
);

/* ===== Manage Bikes ===== */
const SUBS_BY_CAT = {
    "Scooty & EV": ["110cc Scooty", "125cc Sport Scooty", "Electric Scooter"],
    "Motorcycle": ["125cc+", "150cc+", "200cc+", "350cc & Above"],
};
const emptyBike = {
    name: "", brand: "", category: "Motorcycle", subcategory: "150cc+",
    fuel_type: "Petrol", engine_cc: 0, price_min: 0, price_max: 0,
    image: "", images: [], colors: [], power_bhp: 0, torque_nm: 0,
    top_speed: 0, mileage: 0, fuel_tank: 0, weight: 0,
    abs: false, bluetooth: false, battery_kwh: 0, range_km: 0,
    is_featured: false, is_upcoming: false, rating: 4.0, popularity: 50,
    description: "", pros: [], cons: [], youtube_url: "",
};

/* ===== Image Uploader Components (used in Manage Bikes) ===== */
const SingleImageUploader = ({ value, onChange, testIdPrefix = "img" }) => {
    const ref = useRef(null);
    const [busy, setBusy] = useState(false);

    const onFile = async (f) => {
        if (!f) return;
        setBusy(true);
        try {
            const { url } = await uploadFile(f, "image");
            onChange(url);
            toast.success("Image uploaded");
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Upload failed");
        } finally { setBusy(false); if (ref.current) ref.current.value = ""; }
    };

    return (
        <div className="space-y-2">
            {value ? (
                <div className="relative group inline-block border border-zinc-200 rounded-lg overflow-hidden bg-[#F4F6F8]">
                    <img src={resolveAsset(value)} alt="" className="w-40 h-32 object-contain" />
                    <button
                        type="button"
                        onClick={() => onChange("")}
                        className="absolute top-1 right-1 bg-[#E31837] text-white w-7 h-7 rounded-full flex items-center justify-center opacity-90 hover:opacity-100"
                        data-testid={`${testIdPrefix}-remove`}
                        title="Remove"
                    >
                        <Trash2 size={12} />
                    </button>
                </div>
            ) : (
                <div
                    onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("ring-2", "ring-[#E31837]"); }}
                    onDragLeave={(e) => e.currentTarget.classList.remove("ring-2", "ring-[#E31837]")}
                    onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove("ring-2", "ring-[#E31837]"); onFile(e.dataTransfer.files?.[0]); }}
                    onClick={() => ref.current?.click()}
                    className="border-2 border-dashed border-zinc-300 rounded-lg p-5 text-center cursor-pointer hover:bg-zinc-50 transition"
                    data-testid={`${testIdPrefix}-drop`}
                >
                    <p className="text-sm font-bold text-[#0A2540]">{busy ? "Uploading…" : "📷 Click or drop image"}</p>
                    <p className="text-[11px] text-zinc-500 mt-1">JPG · PNG · WEBP · max 8 MB</p>
                </div>
            )}
            <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/jpg" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} data-testid={`${testIdPrefix}-input`} />
        </div>
    );
};

const MultiImageUploader = ({ value = [], onChange, testIdPrefix = "imgs" }) => {
    const ref = useRef(null);
    const [busy, setBusy] = useState(false);

    const addFiles = async (files) => {
        if (!files || files.length === 0) return;
        setBusy(true);
        const next = [...value];
        try {
            for (const f of Array.from(files)) {
                if (next.length >= 12) { toast.error("Max 12 images"); break; }
                const { url } = await uploadFile(f, "image");
                next.push(url);
            }
            onChange(next);
            toast.success(`${files.length} image(s) uploaded`);
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Upload failed");
        } finally { setBusy(false); if (ref.current) ref.current.value = ""; }
    };

    const remove = (i) => onChange(value.filter((_, idx) => idx !== i));

    return (
        <div className="space-y-3">
            <div
                onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("ring-2", "ring-[#E31837]"); }}
                onDragLeave={(e) => e.currentTarget.classList.remove("ring-2", "ring-[#E31837]")}
                onDrop={(e) => { e.preventDefault(); e.currentTarget.classList.remove("ring-2", "ring-[#E31837]"); addFiles(e.dataTransfer.files); }}
                onClick={() => ref.current?.click()}
                className="border-2 border-dashed border-zinc-300 rounded-lg p-5 text-center cursor-pointer hover:bg-zinc-50 transition"
                data-testid={`${testIdPrefix}-drop`}
            >
                <p className="text-sm font-bold text-[#0A2540]">{busy ? "Uploading…" : "📷 Drop multiple images or click to pick"}</p>
                <p className="text-[11px] text-zinc-500 mt-1">JPG · PNG · WEBP · max 8 MB each · {value.length}/12 added</p>
            </div>
            <input ref={ref} type="file" accept="image/jpeg,image/png,image/webp,image/jpg" multiple className="hidden" onChange={(e) => addFiles(e.target.files)} data-testid={`${testIdPrefix}-input`} />

            {value.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                    {value.map((url, i) => (
                        <div key={`${url}-${i}`} className="relative group aspect-square bg-[#F4F6F8] border border-zinc-200 rounded-md overflow-hidden" data-testid={`${testIdPrefix}-${i}`}>
                            <img src={resolveAsset(url)} alt="" className="w-full h-full object-contain p-1" />
                            <button
                                type="button"
                                onClick={() => remove(i)}
                                className="absolute top-1 right-1 bg-[#E31837] text-white w-6 h-6 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                                data-testid={`${testIdPrefix}-remove-${i}`}
                            >
                                <Trash2 size={10} />
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const ManageBikes = () => {
    const [bikes, setBikes] = useState([]);
    const [open, setOpen] = useState(false);
    const [edit, setEdit] = useState(null);
    const [form, setForm] = useState(emptyBike);
    const [search, setSearch] = useState("");

    const load = () => api.get("/bikes?limit=500").then(r => setBikes(r.data.items || []));
    useEffect(() => { load(); }, []);

    const openCreate = () => { setForm(emptyBike); setEdit(null); setOpen(true); };
    const openEdit = (b) => {
        setForm({ ...emptyBike, ...b });
        setEdit(b);
        setOpen(true);
    };

    const save = async () => {
        try {
            const body = {
                ...form,
                images: typeof form.images === "string" ? form.images.split(",").map(s => s.trim()).filter(Boolean) : form.images,
                colors: typeof form.colors === "string" ? form.colors.split(",").map(s => s.trim()).filter(Boolean) : form.colors,
                pros: typeof form.pros === "string" ? form.pros.split("\n").map(s => s.trim()).filter(Boolean) : form.pros,
                cons: typeof form.cons === "string" ? form.cons.split("\n").map(s => s.trim()).filter(Boolean) : form.cons,
            };
            if (edit) await api.put(`/admin/bikes/${edit.id}`, body);
            else await api.post("/admin/bikes", body);
            toast.success(edit ? "Bike updated" : "Bike added");
            setOpen(false);
            load();
        } catch (e) {
            toast.error(e.response?.data?.detail || "Failed");
        }
    };

    const remove = async (b) => {
        if (!window.confirm(`Delete ${b.name}?`)) return;
        await api.delete(`/admin/bikes/${b.id}`);
        toast.success("Deleted");
        load();
    };

    const filtered = bikes.filter(b =>
        !search || (b.name + " " + b.brand).toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div data-testid="admin-bikes-page">
            <div className="flex items-center justify-between mb-5">
                <h1 className="font-display font-bold text-3xl">Manage Bikes</h1>
                <button onClick={openCreate} className="btn btn-primary btn-sm" data-testid="admin-add-bike"><Plus size={14} /> Add Bike</button>
            </div>
            <input className="input mb-4" placeholder="Search by name or brand…" value={search} onChange={(e) => setSearch(e.target.value)} data-testid="admin-bikes-search" />

            <div className="bike-card overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-[#fafafa]">
                        <tr className="text-left uppercase text-xs text-[#7a7a84]">
                            <th className="p-3">Bike</th>
                            <th className="p-3">Category</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Flags</th>
                            <th className="p-3"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map(b => (
                            <tr key={b.id} className="border-t border-[#e5e7eb]" data-testid={`admin-bike-row-${b.id}`}>
                                <td className="p-3">
                                    <div className="flex items-center gap-3">
                                        <img src={b.image} alt={b.name} className="w-12 h-12 rounded-lg object-cover" />
                                        <div>
                                            <p className="font-display font-bold">{b.name}</p>
                                            <p className="text-xs text-[#7a7a84]">{b.brand}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-3">{b.subcategory}</td>
                                <td className="p-3">{formatPrice(b.price_min)}</td>
                                <td className="p-3">
                                    {b.is_featured && <span className="chip chip-red text-[10px] mr-1">Featured</span>}
                                    {b.is_upcoming && <span className="chip text-[10px]">Upcoming</span>}
                                </td>
                                <td className="p-3 text-right">
                                    <button onClick={() => openEdit(b)} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded" data-testid={`admin-bike-edit-${b.id}`}><Pencil size={14} /></button>
                                    <button onClick={() => remove(b)} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded" data-testid={`admin-bike-delete-${b.id}`}><Trash2 size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={open} onClose={() => setOpen(false)} title={edit ? "Edit Bike" : "Add Bike"} wide>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <TextField label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
                    <TextField label="Brand" value={form.brand} onChange={(v) => setForm({ ...form, brand: v })} />

                    <div>
                        <label className="label">Category</label>
                        <select className="input" value={form.category} onChange={(e) => {
                            const cat = e.target.value;
                            setForm({ ...form, category: cat, subcategory: SUBS_BY_CAT[cat][0] });
                        }}>
                            <option>Scooty & EV</option>
                            <option>Motorcycle</option>
                        </select>
                    </div>
                    <div>
                        <label className="label">Subcategory</label>
                        <select className="input" value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })}>
                            {(SUBS_BY_CAT[form.category] || []).map(s => <option key={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="label">Fuel Type</label>
                        <select className="input" value={form.fuel_type} onChange={(e) => setForm({ ...form, fuel_type: e.target.value })}>
                            <option>Petrol</option>
                            <option>Electric</option>
                        </select>
                    </div>
                    <TextField label="Engine CC" type="number" value={form.engine_cc} onChange={(v) => setForm({ ...form, engine_cc: v })} />

                    <TextField label="Price Min (₹)" type="number" value={form.price_min} onChange={(v) => setForm({ ...form, price_min: v })} />
                    <TextField label="Price Max (₹)" type="number" value={form.price_max} onChange={(v) => setForm({ ...form, price_max: v })} />

                    <div className="md:col-span-2">
                        <label className="label">Main Image (single upload)</label>
                        <SingleImageUploader
                            value={form.image}
                            onChange={(url) => setForm({ ...form, image: url })}
                            testIdPrefix="bike-main-image"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="label">Additional Images (multiple uploads)</label>
                        <MultiImageUploader
                            value={Array.isArray(form.images) ? form.images : (typeof form.images === "string" && form.images ? form.images.split(",").map(s => s.trim()).filter(Boolean) : [])}
                            onChange={(arr) => setForm({ ...form, images: arr })}
                            testIdPrefix="bike-additional"
                        />
                    </div>
                    <div className="md:col-span-2">
                        <label className="label">Colors (comma-separated)</label>
                        <input className="input" value={Array.isArray(form.colors) ? form.colors.join(", ") : form.colors} onChange={(e) => setForm({ ...form, colors: e.target.value })} />
                    </div>

                    <TextField label="Power (bhp)" type="number" value={form.power_bhp} onChange={(v) => setForm({ ...form, power_bhp: v })} />
                    <TextField label="Torque (Nm)" type="number" value={form.torque_nm} onChange={(v) => setForm({ ...form, torque_nm: v })} />
                    <TextField label="Top Speed (km/h)" type="number" value={form.top_speed} onChange={(v) => setForm({ ...form, top_speed: v })} />
                    <TextField label="Mileage (kmpl)" type="number" value={form.mileage} onChange={(v) => setForm({ ...form, mileage: v })} />
                    <TextField label="Fuel Tank (L)" type="number" value={form.fuel_tank} onChange={(v) => setForm({ ...form, fuel_tank: v })} />
                    <TextField label="Weight (kg)" type="number" value={form.weight} onChange={(v) => setForm({ ...form, weight: v })} />
                    <TextField label="Battery (kWh)" type="number" value={form.battery_kwh} onChange={(v) => setForm({ ...form, battery_kwh: v })} />
                    <TextField label="Range (km)" type="number" value={form.range_km} onChange={(v) => setForm({ ...form, range_km: v })} />
                    <TextField label="Rating (0-5)" type="number" value={form.rating} onChange={(v) => setForm({ ...form, rating: v })} />
                    <TextField label="Popularity (0-100)" type="number" value={form.popularity} onChange={(v) => setForm({ ...form, popularity: v })} />

                    <div className="md:col-span-2">
                        <TextField label="YouTube URL (per-bike video, shown on detail page)" value={form.youtube_url} onChange={(v) => setForm({ ...form, youtube_url: v })} placeholder="https://www.youtube.com/watch?v=…" />
                    </div>

                    <Toggle label="ABS" checked={form.abs} onChange={(v) => setForm({ ...form, abs: v })} />
                    <Toggle label="Bluetooth" checked={form.bluetooth} onChange={(v) => setForm({ ...form, bluetooth: v })} />
                    <Toggle label="Featured" checked={form.is_featured} onChange={(v) => setForm({ ...form, is_featured: v })} />
                    <Toggle label="Upcoming" checked={form.is_upcoming} onChange={(v) => setForm({ ...form, is_upcoming: v })} />

                    <div className="md:col-span-2">
                        <label className="label">Description</label>
                        <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                    </div>
                    <div>
                        <label className="label">Pros (one per line)</label>
                        <textarea className="input" rows={3} value={Array.isArray(form.pros) ? form.pros.join("\n") : form.pros} onChange={(e) => setForm({ ...form, pros: e.target.value })} />
                    </div>
                    <div>
                        <label className="label">Cons (one per line)</label>
                        <textarea className="input" rows={3} value={Array.isArray(form.cons) ? form.cons.join("\n") : form.cons} onChange={(e) => setForm({ ...form, cons: e.target.value })} />
                    </div>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                    <button onClick={() => setOpen(false)} className="btn btn-white btn-sm">Cancel</button>
                    <button onClick={save} className="btn btn-primary btn-sm" data-testid="admin-save-bike">{edit ? "Save Changes" : "Add Bike"}</button>
                </div>
            </Modal>
        </div>
    );
};

/* ===== Manage News ===== */
const emptyNews = { title: "", slug: "", category: "News", image: "", excerpt: "", content: "", author: "Servall Team" };
const ManageNews = () => {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [edit, setEdit] = useState(null);
    const [form, setForm] = useState(emptyNews);
    const load = () => api.get("/news?limit=200").then(r => setItems(r.data || []));
    useEffect(() => { load(); }, []);

    const save = async () => {
        try {
            if (edit) await api.put(`/admin/news/${edit.id}`, form);
            else await api.post("/admin/news", form);
            toast.success(edit ? "Article updated" : "Article added");
            setOpen(false); load();
        } catch (e) { toast.error("Failed"); }
    };

    const remove = async (n) => {
        if (!window.confirm(`Delete "${n.title}"?`)) return;
        await api.delete(`/admin/news/${n.id}`);
        toast.success("Deleted"); load();
    };

    return (
        <div data-testid="admin-news-page">
            <div className="flex items-center justify-between mb-5">
                <h1 className="font-display font-bold text-3xl">Manage News</h1>
                <button onClick={() => { setForm(emptyNews); setEdit(null); setOpen(true); }} className="btn btn-primary btn-sm"><Plus size={14} /> Add Article</button>
            </div>
            <div className="bike-card overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-[#fafafa]"><tr className="text-left uppercase text-xs text-[#7a7a84]"><th className="p-3">Title</th><th className="p-3">Category</th><th className="p-3">Author</th><th className="p-3"></th></tr></thead>
                    <tbody>
                        {items.map(n => (
                            <tr key={n.id} className="border-t border-[#e5e7eb]">
                                <td className="p-3 font-medium">{n.title}</td>
                                <td className="p-3"><span className="chip chip-red text-[10px]">{n.category}</span></td>
                                <td className="p-3">{n.author}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => { setForm(n); setEdit(n); setOpen(true); }} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded"><Pencil size={14} /></button>
                                    <button onClick={() => remove(n)} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded"><Trash2 size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal open={open} onClose={() => setOpen(false)} title={edit ? "Edit Article" : "Add Article"} wide>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <TextField label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
                    <TextField label="Slug (optional)" value={form.slug} onChange={(v) => setForm({ ...form, slug: v })} />
                    <div>
                        <label className="label">Category</label>
                        <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                            <option>News</option><option>Reviews</option><option>Tips</option><option>EV</option><option>Launches</option>
                        </select>
                    </div>
                    <TextField label="Author" value={form.author} onChange={(v) => setForm({ ...form, author: v })} />
                    <div className="md:col-span-2"><TextField label="Image URL" value={form.image} onChange={(v) => setForm({ ...form, image: v })} /></div>
                    <div className="md:col-span-2">
                        <label className="label">Excerpt</label>
                        <textarea className="input" rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
                    </div>
                    <div className="md:col-span-2">
                        <label className="label">Content</label>
                        <textarea className="input" rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
                    </div>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                    <button onClick={() => setOpen(false)} className="btn btn-white btn-sm">Cancel</button>
                    <button onClick={save} className="btn btn-primary btn-sm">Save</button>
                </div>
            </Modal>
        </div>
    );
};

/* ===== Manage Dealers ===== */
const emptyDealer = { name: "", brand: "", city: "", address: "", phone: "", email: "", lat: 0, lng: 0, working_hours: "Mon-Sat 10AM - 8PM" };
const ManageDealers = () => {
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [edit, setEdit] = useState(null);
    const [form, setForm] = useState(emptyDealer);
    const load = () => api.get("/dealers").then(r => setItems(r.data || []));
    useEffect(() => { load(); }, []);

    const save = async () => {
        try {
            if (edit) await api.put(`/admin/dealers/${edit.id}`, form);
            else await api.post("/admin/dealers", form);
            toast.success(edit ? "Branch updated" : "Branch added");
            setOpen(false); load();
        } catch (e) { toast.error("Failed"); }
    };

    const remove = async (d) => {
        if (!window.confirm(`Delete ${d.name}?`)) return;
        await api.delete(`/admin/dealers/${d.id}`);
        toast.success("Deleted"); load();
    };

    return (
        <div data-testid="admin-dealers-page">
            <div className="flex items-center justify-between mb-5">
                <h1 className="font-display font-bold text-3xl">Manage Branches</h1>
                <button onClick={() => { setForm(emptyDealer); setEdit(null); setOpen(true); }} className="btn btn-primary btn-sm"><Plus size={14} /> Add Branch</button>
            </div>
            <div className="bike-card overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-[#fafafa]"><tr className="text-left uppercase text-xs text-[#7a7a84]"><th className="p-3">Branch</th><th className="p-3">Brand</th><th className="p-3">City</th><th className="p-3">Phone</th><th className="p-3"></th></tr></thead>
                    <tbody>
                        {items.map(d => (
                            <tr key={d.id} className="border-t border-[#e5e7eb]">
                                <td className="p-3 font-medium">{d.name}</td>
                                <td className="p-3"><span className="chip chip-brand text-[10px]">{d.brand}</span></td>
                                <td className="p-3">{d.city}</td>
                                <td className="p-3">{d.phone}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => { setForm(d); setEdit(d); setOpen(true); }} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded"><Pencil size={14} /></button>
                                    <button onClick={() => remove(d)} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded"><Trash2 size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <Modal open={open} onClose={() => setOpen(false)} title={edit ? "Edit Branch" : "Add Branch"} wide>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <TextField label="Branch Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} />
                    <TextField label="Brand" value={form.brand} onChange={(v) => setForm({ ...form, brand: v })} />
                    <TextField label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} />
                    <TextField label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} />
                    <div className="md:col-span-2"><TextField label="Email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} /></div>
                    <div className="md:col-span-2"><TextField label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} /></div>
                    <TextField label="Latitude" type="number" value={form.lat} onChange={(v) => setForm({ ...form, lat: v })} />
                    <TextField label="Longitude" type="number" value={form.lng} onChange={(v) => setForm({ ...form, lng: v })} />
                    <div className="md:col-span-2"><TextField label="Working Hours" value={form.working_hours} onChange={(v) => setForm({ ...form, working_hours: v })} /></div>
                </div>
                <div className="mt-5 flex justify-end gap-2">
                    <button onClick={() => setOpen(false)} className="btn btn-white btn-sm">Cancel</button>
                    <button onClick={save} className="btn btn-primary btn-sm">Save</button>
                </div>
            </Modal>
        </div>
    );
};

/* ===== Manage Videos ===== */
const emptyVideo = { title: "", video_url: "", thumbnail: "", is_active: true, section: "reels" };
const ManageVideos = () => {
    const { settings, reload } = useSettings();
    const [items, setItems] = useState([]);
    const [open, setOpen] = useState(false);
    const [edit, setEdit] = useState(null);
    const [form, setForm] = useState(emptyVideo);

    const load = () => api.get("/videos").then(r => setItems(r.data || []));
    useEffect(() => { load(); }, []);

    const toggleGlobal = async (v) => {
        await api.put("/admin/settings", { ...(settings || {}), live_videos_enabled: v });
        await reload();
        toast.success(`Videos ${v ? "enabled" : "disabled"}`);
    };

    const save = async () => {
        try {
            if (edit) await api.put(`/admin/videos/${edit.id}`, form);
            else await api.post("/admin/videos", form);
            toast.success(edit ? "Video updated" : "Video added");
            setOpen(false); load();
        } catch (e) { toast.error("Failed"); }
    };

    const remove = async (v) => {
        if (!window.confirm(`Delete "${v.title}"?`)) return;
        await api.delete(`/admin/videos/${v.id}`);
        toast.success("Deleted"); load();
    };

    return (
        <div data-testid="admin-videos-page">
            <div className="flex items-center justify-between mb-5">
                <h1 className="font-display font-bold text-3xl">Manage Videos</h1>
                <button onClick={() => { setForm(emptyVideo); setEdit(null); setOpen(true); }} className="btn btn-primary btn-sm"><Plus size={14} /> Add Video</button>
            </div>

            <div className="bike-card p-4 mb-5 flex items-center justify-between">
                <div>
                    <p className="font-display font-bold">Live Videos Section</p>
                    <p className="text-sm text-[#7a7a84]">Globally show or hide the Videos section on the homepage.</p>
                </div>
                <button onClick={() => toggleGlobal(!settings?.live_videos_enabled)}
                    className={`w-14 h-8 rounded-full transition-colors ${settings?.live_videos_enabled ? "bg-[#10B981]" : "bg-[#e5e7eb]"}`}
                    data-testid="videos-global-toggle">
                    <span className={`block w-6 h-6 rounded-full bg-white shadow transition-transform translate-y-1 ${settings?.live_videos_enabled ? "translate-x-7" : "translate-x-1"}`} />
                </button>
            </div>

            <div className="bike-card overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-[#fafafa]"><tr className="text-left uppercase text-xs text-[#7a7a84]"><th className="p-3">Title</th><th className="p-3">Section</th><th className="p-3">Active</th><th className="p-3"></th></tr></thead>
                    <tbody>
                        {items.map(v => (
                            <tr key={v.id} className="border-t border-[#e5e7eb]">
                                <td className="p-3 font-medium"><a href={v.video_url || v.youtube_url} target="_blank" rel="noreferrer" className="hover:text-[#ED1C24]">{v.title}</a></td>
                                <td className="p-3"><span className="chip text-[10px]">{v.section}</span></td>
                                <td className="p-3">{v.is_active ? <Check size={14} className="text-[#10B981]" /> : <X size={14} className="text-[#7a7a84]" />}</td>
                                <td className="p-3 text-right">
                                    <button onClick={() => { setForm({ ...emptyVideo, ...v }); setEdit(v); setOpen(true); }} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded"><Pencil size={14} /></button>
                                    <button onClick={() => remove(v)} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded"><Trash2 size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Modal open={open} onClose={() => setOpen(false)} title={edit ? "Edit Video" : "Add Video"}>
                <div className="space-y-3">
                    <TextField label="Title" value={form.title} onChange={(v) => setForm({ ...form, title: v })} />
                    <TextField label="Video URL (direct MP4)" value={form.video_url} onChange={(v) => setForm({ ...form, video_url: v })} placeholder="https://your-cdn.com/reel.mp4" />
                    <p className="text-xs text-[#7a7a84] -mt-1">Paste a direct .mp4 link from your CDN (Cloudinary, Bunny, S3, Drive direct link). This plays as an auto-looping silent reel on the homepage.</p>
                    <TextField label="Poster Image (optional)" value={form.thumbnail} onChange={(v) => setForm({ ...form, thumbnail: v })} placeholder="https://…/poster.jpg" />
                    <div>
                        <label className="label">Section</label>
                        <select className="input" value={form.section} onChange={(e) => setForm({ ...form, section: e.target.value })}>
                            <option value="reels">Reels (homepage)</option>
                            <option value="hero">Hero</option>
                        </select>
                    </div>
                    <Toggle label="Active" checked={form.is_active} onChange={(v) => setForm({ ...form, is_active: v })} />
                </div>
                <div className="mt-5 flex justify-end gap-2">
                    <button onClick={() => setOpen(false)} className="btn btn-white btn-sm">Cancel</button>
                    <button onClick={save} className="btn btn-primary btn-sm">Save</button>
                </div>
            </Modal>
        </div>
    );
};

/* ===== Leads ===== */
const Leads = () => {
    const [items, setItems] = useState([]);
    const load = () => api.get("/admin/leads").then(r => setItems(r.data || []));
    useEffect(() => { load(); }, []);

    const remove = async (id) => {
        if (!window.confirm("Delete this lead?")) return;
        await api.delete(`/admin/leads/${id}`);
        toast.success("Deleted"); load();
    };

    const exportCsv = () => {
        const header = ["Date", "Name", "Phone", "Email", "City", "Bike", "Intent"];
        const rows = items.map(l => [
            new Date(l.created_at).toLocaleString("en-IN"),
            l.name, l.phone, l.email, l.city, l.bike_name, l.intent,
        ]);
        const csv = [header, ...rows].map(r => r.map(c => `"${(c || "").toString().replace(/"/g, '""')}"`).join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url; a.download = `servall-leads-${Date.now()}.csv`; a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div data-testid="admin-leads-page">
            <div className="flex items-center justify-between mb-5">
                <h1 className="font-display font-bold text-3xl">Leads & Inquiries</h1>
                <button onClick={exportCsv} className="btn btn-white btn-sm" data-testid="leads-export"><Download size={14} /> Export CSV</button>
            </div>
            <div className="bike-card overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-[#fafafa]"><tr className="text-left uppercase text-xs text-[#7a7a84]"><th className="p-3">Date</th><th className="p-3">Name</th><th className="p-3">Phone</th><th className="p-3">City</th><th className="p-3">Bike</th><th className="p-3">Intent</th><th className="p-3"></th></tr></thead>
                    <tbody>
                        {items.map(l => (
                            <tr key={l.id} className="border-t border-[#e5e7eb]">
                                <td className="p-3 whitespace-nowrap">{new Date(l.created_at).toLocaleDateString("en-IN")}</td>
                                <td className="p-3 font-medium">{l.name}</td>
                                <td className="p-3">{l.phone}</td>
                                <td className="p-3">{l.city}</td>
                                <td className="p-3">{l.bike_name || "—"}</td>
                                <td className="p-3"><span className="chip chip-red text-[10px]">{l.intent}</span></td>
                                <td className="p-3 text-right">
                                    <button onClick={() => remove(l.id)} className="p-2 hover:bg-[#fff5f5] hover:text-[#ED1C24] rounded"><Trash2 size={14} /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {items.length === 0 && <p className="p-10 text-center text-[#7a7a84]">No leads yet.</p>}
            </div>
        </div>
    );
};

/* ===== Site Settings ===== */
const SettingsPage = () => {
    const { settings, reload } = useSettings();
    const [form, setForm] = useState(null);
    const [bikes, setBikes] = useState([]);

    useEffect(() => { if (settings) setForm({ ...settings }); }, [settings]);
    useEffect(() => { api.get("/bikes?limit=500").then(r => setBikes(r.data.items || [])); }, []);

    if (!form) return <p className="text-[#7a7a84]">Loading…</p>;

    const save = async () => {
        try {
            await api.put("/admin/settings", form);
            await reload();
            toast.success("Settings saved");
        } catch (e) { toast.error("Failed"); }
    };

    const toggleShowcase = (id) => {
        const cur = form.hero_showcase_bike_ids || [];
        if (cur.includes(id)) setForm({ ...form, hero_showcase_bike_ids: cur.filter(x => x !== id) });
        else if (cur.length < 6) setForm({ ...form, hero_showcase_bike_ids: [...cur, id] });
        else toast.error("Maximum 6 bikes");
    };

    return (
        <div data-testid="admin-settings-page">
            <div className="flex items-center justify-between mb-5">
                <h1 className="font-display font-bold text-3xl">Site Settings</h1>
                <button onClick={save} className="btn btn-primary btn-sm" data-testid="settings-save">Save Changes</button>
            </div>

            <div className="bike-card p-6 mb-5">
                <h3 className="font-display font-bold text-lg mb-4">Branding & Hero</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <TextField label="Site Name" value={form.site_name} onChange={(v) => setForm({ ...form, site_name: v })} />
                    <TextField label="Tagline" value={form.site_tagline} onChange={(v) => setForm({ ...form, site_tagline: v })} />
                    <div className="md:col-span-2"><TextField label="Hero Eyebrow" value={form.hero_eyebrow} onChange={(v) => setForm({ ...form, hero_eyebrow: v })} /></div>
                    <TextField label="Hero Title (line 1)" value={form.hero_title_1} onChange={(v) => setForm({ ...form, hero_title_1: v })} />
                    <TextField label="Hero Title (line 2)" value={form.hero_title_2} onChange={(v) => setForm({ ...form, hero_title_2: v })} />
                    <div className="md:col-span-2">
                        <label className="label">Hero Subtitle</label>
                        <textarea className="input" rows={2} value={form.hero_subtitle} onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })} />
                    </div>
                    <TextField label="Primary CTA Label" value={form.hero_cta_primary} onChange={(v) => setForm({ ...form, hero_cta_primary: v })} />
                    <TextField label="Secondary CTA Label" value={form.hero_cta_secondary} onChange={(v) => setForm({ ...form, hero_cta_secondary: v })} />
                </div>
            </div>

            <div className="bike-card p-6 mb-5">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-display font-bold text-lg">Hero Showcase Auto-Flip</h3>
                    <Toggle label="Enabled" checked={form.hero_showcase_enabled} onChange={(v) => setForm({ ...form, hero_showcase_enabled: v })} />
                </div>
                <TextField label="Showcase Label" value={form.hero_showcase_label} onChange={(v) => setForm({ ...form, hero_showcase_label: v })} />
                <p className="label mt-4">Select up to 6 bikes ({(form.hero_showcase_bike_ids || []).length}/6)</p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2 max-h-80 overflow-y-auto p-2 border border-[#e5e7eb] rounded-xl">
                    {bikes.map(b => {
                        const on = (form.hero_showcase_bike_ids || []).includes(b.id);
                        return (
                            <button key={b.id} onClick={() => toggleShowcase(b.id)}
                                className={`text-left p-2 rounded-lg border-2 ${on ? "border-[#ED1C24] bg-[#fff5f5]" : "border-[#e5e7eb]"}`}>
                                <p className="text-[10px] uppercase text-[#7a7a84]">{b.brand}</p>
                                <p className="text-xs font-display font-bold leading-tight">{b.name}</p>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="bike-card p-6 mb-5">
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-display font-bold text-lg">Live Videos Section</h3>
                        <p className="text-sm text-[#7a7a84]">Show/hide the videos section on the homepage.</p>
                    </div>
                    <Toggle label="Enabled" checked={form.live_videos_enabled} onChange={(v) => setForm({ ...form, live_videos_enabled: v })} />
                </div>
            </div>

            <div className="bike-card p-6 mb-5">
                <h3 className="font-display font-bold text-lg mb-4">Contact & Social</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <TextField label="Support Email" value={form.support_email} onChange={(v) => setForm({ ...form, support_email: v })} />
                    <TextField label="Support Phone" value={form.support_phone} onChange={(v) => setForm({ ...form, support_phone: v })} />
                    <TextField label="WhatsApp Number (with +91)" value={form.social_whatsapp} onChange={(v) => setForm({ ...form, social_whatsapp: v })} />
                    <TextField label="Instagram URL" value={form.social_instagram} onChange={(v) => setForm({ ...form, social_instagram: v })} />
                    <div className="md:col-span-2"><TextField label="YouTube URL" value={form.social_youtube} onChange={(v) => setForm({ ...form, social_youtube: v })} /></div>
                </div>
            </div>

            <div className="bike-card p-6">
                <TextField label="Footer Text" value={form.footer_text} onChange={(v) => setForm({ ...form, footer_text: v })} />
            </div>
        </div>
    );
};

/* ===== Hero Showcase Images (4-image auto-loop) ===== */
const HeroShowcaseEditor = () => {
    const [images, setImages] = useState([]);
    const [busy, setBusy] = useState(false);
    const fileRef = useRef(null);

    useEffect(() => {
        api.get("/config/showcase-images").then(r => setImages(r.data?.images || []));
    }, []);

    const save = async (next) => {
        setImages(next);
        try {
            await api.put("/admin/showcase-images", { images: next });
            toast.success("Hero showcase updated · live on homepage");
        } catch { toast.error("Failed to save"); }
    };

    const onFiles = async (files) => {
        if (!files || files.length === 0) return;
        setBusy(true);
        const next = [...images];
        try {
            for (const f of Array.from(files)) {
                if (next.length >= 8) {
                    toast.error("Max 8 images");
                    break;
                }
                const { url } = await uploadFile(f, "image");
                next.push(url);
            }
            await save(next);
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Upload failed");
        } finally { setBusy(false); if (fileRef.current) fileRef.current.value = ""; }
    };

    const remove = (i) => save(images.filter((_, idx) => idx !== i));
    const move = (i, dir) => {
        const j = i + dir;
        if (j < 0 || j >= images.length) return;
        const next = [...images];
        [next[i], next[j]] = [next[j], next[i]];
        save(next);
    };

    return (
        <div className="bike-card p-6 mb-5 border-2 border-[#E31837]/20" data-testid="hero-showcase-editor">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                <div>
                    <h3 className="font-display font-bold text-lg">Hero Showcase · Auto-Loop Carousel</h3>
                    <p className="text-xs text-[#7a7a84] mt-1">Upload 4 bike photos — they cycle every 3 seconds on the homepage hero. Drag-drop or click to pick.</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-[#E31837]/10 text-[#E31837] font-black">{images.length} / 8</span>
            </div>

            {/* Drop zone */}
            <div
                onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("ring-2", "ring-[#E31837]"); }}
                onDragLeave={(e) => e.currentTarget.classList.remove("ring-2", "ring-[#E31837]")}
                onDrop={(e) => {
                    e.preventDefault();
                    e.currentTarget.classList.remove("ring-2", "ring-[#E31837]");
                    onFiles(e.dataTransfer.files);
                }}
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-zinc-300 rounded-xl p-6 text-center cursor-pointer hover:bg-zinc-50 transition-colors"
                data-testid="hero-dropzone"
            >
                <p className="text-sm font-bold text-[#0A2540]">
                    {busy ? "Uploading…" : "📷 Drag-drop images here or click to upload"}
                </p>
                <p className="text-[11px] text-[#7a7a84] mt-1">PNG · JPG · WEBP · max 8 MB each</p>
                <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} data-testid="hero-file-input" />
            </div>

            {/* Image grid */}
            {images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5">
                    {images.map((url, i) => (
                        <div key={`${url}-${i}`} className="relative group aspect-[4/3] bg-[#F4F6F8] rounded-lg overflow-hidden border border-zinc-200" data-testid={`showcase-img-${i}`}>
                            <img src={resolveAsset(url)} alt="" className="w-full h-full object-contain p-2" />
                            <span className="absolute top-1 left-1 text-[9px] font-black bg-black/70 text-white px-1.5 py-0.5 rounded">{i + 1}</span>
                            <div className="absolute inset-0 flex items-center justify-center gap-1 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => move(i, -1)} disabled={i === 0} className="bg-white text-[#0A2540] w-7 h-7 rounded-full text-xs font-bold disabled:opacity-30" title="Move left">←</button>
                                <button onClick={() => move(i, 1)} disabled={i === images.length - 1} className="bg-white text-[#0A2540] w-7 h-7 rounded-full text-xs font-bold disabled:opacity-30" title="Move right">→</button>
                                <button onClick={() => remove(i)} className="bg-[#E31837] text-white w-7 h-7 rounded-full flex items-center justify-center" title="Remove" data-testid={`showcase-remove-${i}`}>
                                    <Trash2 size={12} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

/* ===== Site CMS (homepage_config) ===== */
const SiteCMS = () => {
    const [cfg, setCfg] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => { api.get("/config/homepage-layout").then(r => setCfg(r.data)); }, []);

    const save = async () => {
        if (!cfg) return;
        setSaving(true);
        try {
            const { data } = await api.put("/admin/homepage-config", cfg);
            setCfg(data);
            toast.success("Homepage CMS updated · live across all visitors");
        } catch { toast.error("Failed to save"); }
        finally { setSaving(false); }
    };

    if (!cfg) return <p className="text-[#7a7a84]">Loading config…</p>;

    const groups = [
        { title: "Topbar", fields: [
            ["topbarAlert", "Topbar Alert Text"],
            ["btnServiceLabel", "Service CTA Label"],
            ["btnTrackerLabel", "Tracker CTA Label"],
        ]},
        { title: "Hero Section", fields: [
            ["heroEyebrow", "Eyebrow Tagline"],
            ["heroHeadlineLine1", "Headline Line 1"],
            ["heroHeadlineLine2", "Headline Line 2"],
            ["heroHeadlineAccent", "Headline Accent (crimson)"],
            ["heroSubcopy", "Hero Sub-copy", true],
            ["ctaPrimaryLabel", "Primary CTA Label"],
            ["ctaSecondaryLabel", "Secondary CTA Label"],
        ]},
        { title: "Trust Metrics Block", fields: [
            ["metricsTitle", "Metrics Headline", true],
            ["metricsSub", "Metrics Sub-copy", true],
        ]},
        { title: "Footer CTA Block", fields: [
            ["ctaFooterTitle", "Footer CTA Title", true],
            ["ctaFooterSub", "Footer CTA Sub-copy", true],
            ["ctaFooterButton", "Footer Button Label"],
        ]},
    ];

    return (
        <div data-testid="admin-cms-page">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                <div>
                    <h1 className="font-display font-bold text-3xl">Site CMS · Homepage</h1>
                    <p className="text-sm text-[#7a7a84] mt-1">Every string below renders live on the public homepage instantly after save.</p>
                </div>
                <button onClick={save} disabled={saving} className="btn btn-primary btn-sm" data-testid="cms-save">
                    {saving ? "Saving…" : "Save Global UI Layout Updates"}
                </button>
            </div>

            <HeroShowcaseEditor />

            {groups.map((g) => (
                <div key={g.title} className="bike-card p-6 mb-5">
                    <h3 className="font-display font-bold text-lg mb-4">{g.title}</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {g.fields.map(([key, label, wide]) => (
                            <div key={key} className={wide ? "md:col-span-2" : ""}>
                                {wide ? (
                                    <>
                                        <label className="label">{label}</label>
                                        <textarea
                                            className="input"
                                            rows={2}
                                            value={cfg[key] || ""}
                                            onChange={(e) => setCfg({ ...cfg, [key]: e.target.value })}
                                            data-testid={`cms-field-${key}`}
                                        />
                                    </>
                                ) : (
                                    <TextField
                                        label={label}
                                        value={cfg[key] || ""}
                                        onChange={(v) => setCfg({ ...cfg, [key]: v })}
                                    />
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

/* ===== Instagram API Credentials Desk + Reel URL Paster ===== */
const InstagramSettingsModule = () => {
    const [data, setData] = useState(null);
    const [username, setUsername] = useState("");
    const [token, setToken] = useState("");
    const [expiry, setExpiry] = useState("");
    const [saving, setSaving] = useState(false);
    const [streamProbe, setStreamProbe] = useState(null);

    // Reel URL paster state
    const [reels, setReels] = useState([]);
    const [newUrl, setNewUrl] = useState("");
    const [newTitle, setNewTitle] = useState("");
    const [addingReel, setAddingReel] = useState(false);
    const reelFileRef = useRef(null);
    const [uploadingMp4, setUploadingMp4] = useState(false);

    const load = () => api.get("/admin/instagram-settings").then(r => {
        setData(r.data);
        setUsername(r.data.instagram_account_username || "");
        setExpiry(r.data.token_expiry_iso || "");
    });
    const loadReels = () => api.get("/videos?section=reels").then(r => setReels(r.data || []));
    useEffect(() => { load(); loadReels(); }, []);

    const probe = () => api.get("/videos/instagram-stream").then(r => setStreamProbe(r.data));

    const save = async () => {
        setSaving(true);
        try {
            await api.put("/admin/instagram-settings", {
                instagram_account_username: username,
                access_token: token,
                token_expiry_iso: expiry,
            });
            toast.success("Instagram credentials saved");
            setToken("");
            await load();
        } catch { toast.error("Save failed"); }
        finally { setSaving(false); }
    };

    const isInstagramUrl = (u) => /instagram\.com\/(reel|reels|p|tv)\/[A-Za-z0-9_-]+/i.test(u);

    const addReelUrl = async () => {
        if (!newUrl.trim()) return toast.error("Paste an Instagram reel URL");
        if (!isInstagramUrl(newUrl)) return toast.error("Not a valid Instagram URL (must contain /reel/ or /p/)");
        setAddingReel(true);
        try {
            await api.post("/admin/videos", {
                title: newTitle.trim() || "Instagram Reel",
                video_url: newUrl.trim(),
                youtube_url: "",
                thumbnail: "",
                is_active: true,
                section: "reels",
            });
            toast.success("Reel added · live on homepage");
            setNewUrl(""); setNewTitle("");
            await loadReels();
        } catch { toast.error("Failed to add reel"); }
        finally { setAddingReel(false); }
    };

    const toggleActive = async (reel) => {
        try {
            await api.put(`/admin/videos/${reel.id}`, { ...reel, is_active: !reel.is_active });
            toast.success(reel.is_active ? "Hidden from homepage" : "Live on homepage");
            await loadReels();
        } catch { toast.error("Update failed"); }
    };

    const removeReel = async (id) => {
        if (!window.confirm("Remove this reel?")) return;
        try {
            await api.delete(`/admin/videos/${id}`);
            toast.success("Reel removed");
            await loadReels();
        } catch { toast.error("Delete failed"); }
    };

    const onMp4Files = async (files) => {
        if (!files || files.length === 0) return;
        setUploadingMp4(true);
        try {
            for (const f of Array.from(files)) {
                const { url } = await uploadFile(f, "reel");
                await api.post("/admin/videos", {
                    title: f.name.replace(/\.(mp4|mov|webm)$/i, ""),
                    video_url: url,
                    youtube_url: "",
                    thumbnail: "",
                    is_active: true,
                    section: "reels",
                });
            }
            toast.success("MP4 reels uploaded · live on homepage");
            await loadReels();
        } catch (e) {
            toast.error(e?.response?.data?.detail || "Upload failed");
        } finally { setUploadingMp4(false); if (reelFileRef.current) reelFileRef.current.value = ""; }
    };

    if (!data) return <p className="text-[#7a7a84]">Loading…</p>;

    return (
        <div data-testid="admin-instagram-page">
            <h1 className="font-display font-bold text-3xl mb-2">Instagram Reels · Paste & Go</h1>
            <p className="text-sm text-[#7a7a84] mb-6">No Meta API setup needed — just paste any Instagram reel/post URL below. It renders live on the homepage marquee using Instagram's official embed.</p>

            {/* === MP4 FILE UPLOAD (drag-drop) === */}
            <div className="bike-card p-6 mb-5 border-2 border-emerald-200" data-testid="mp4-upload-section">
                <div className="flex items-center gap-2 mb-3">
                    <Video size={20} className="text-emerald-600" />
                    <h3 className="font-display font-bold text-lg">Upload MP4 Reel Files</h3>
                </div>
                <p className="text-xs text-[#7a7a84] mb-4">
                    Got Instagram/Moj reels downloaded as MP4? Drop them here — they autoplay in loop on the homepage just like Instagram reels.
                </p>
                <div
                    onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add("ring-2", "ring-emerald-500"); }}
                    onDragLeave={(e) => e.currentTarget.classList.remove("ring-2", "ring-emerald-500")}
                    onDrop={(e) => {
                        e.preventDefault();
                        e.currentTarget.classList.remove("ring-2", "ring-emerald-500");
                        onMp4Files(e.dataTransfer.files);
                    }}
                    onClick={() => reelFileRef.current?.click()}
                    className="border-2 border-dashed border-zinc-300 rounded-xl p-6 text-center cursor-pointer hover:bg-zinc-50 transition-colors"
                    data-testid="mp4-dropzone"
                >
                    <p className="text-sm font-bold text-[#0A2540]">
                        {uploadingMp4 ? "Uploading…" : "🎬 Drop MP4 files here or click to upload"}
                    </p>
                    <p className="text-[11px] text-[#7a7a84] mt-1">MP4 · WEBM · MOV · max 60 MB each · multiple supported</p>
                    <input ref={reelFileRef} type="file" accept="video/mp4,video/webm,video/quicktime" multiple className="hidden" onChange={(e) => onMp4Files(e.target.files)} data-testid="mp4-file-input" />
                </div>
            </div>

            {/* === INSTAGRAM URL PASTE === */}
            <div className="bike-card p-6 mb-5 border-2 border-[#E31837]/20">
                <div className="flex items-center gap-2 mb-4">
                    <Instagram size={20} className="text-[#E1306C]" />
                    <h3 className="font-display font-bold text-lg">Add Instagram Reel</h3>
                </div>
                <p className="text-xs text-[#7a7a84] mb-4">
                    Paste a URL like <code className="bg-zinc-100 px-2 py-0.5 rounded text-[11px]">https://www.instagram.com/reel/ABC123xyz/</code> — the embed will start playing instantly on the homepage.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-7">
                        <TextField
                            label="Instagram Reel URL"
                            value={newUrl}
                            onChange={setNewUrl}
                        />
                    </div>
                    <div className="md:col-span-3">
                        <TextField
                            label="Caption (optional)"
                            value={newTitle}
                            onChange={setNewTitle}
                        />
                    </div>
                    <div className="md:col-span-2 flex items-end">
                        <button
                            onClick={addReelUrl}
                            disabled={addingReel}
                            className="btn btn-primary w-full justify-center"
                            data-testid="ig-add-reel"
                        >
                            <Plus size={14} /> {addingReel ? "Adding…" : "Add Reel"}
                        </button>
                    </div>
                </div>
            </div>

            {/* === LIST: Current reels === */}
            <div className="bike-card p-6 mb-5">
                <h3 className="font-display font-bold text-lg mb-4">Current Reels on Homepage ({reels.length})</h3>
                {reels.length === 0 ? (
                    <p className="text-sm text-[#7a7a84]">No reels yet. Paste an Instagram URL above to get started.</p>
                ) : (
                    <div className="space-y-2">
                        {reels.map((r) => {
                            const isIG = /instagram\.com/i.test(r.video_url || "");
                            return (
                                <div key={r.id} className="flex items-center gap-3 p-3 border border-[#e5e7eb] rounded-lg" data-testid={`reel-row-${r.id}`}>
                                    <span className={`text-[10px] px-2 py-1 rounded font-black uppercase ${isIG ? "bg-gradient-to-r from-[#833AB4] to-[#FCAF45] text-white" : "bg-zinc-200 text-zinc-700"}`}>
                                        {isIG ? "Instagram" : "MP4"}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-bold truncate">{r.title || "Untitled"}</p>
                                        <p className="text-[11px] text-[#7a7a84] truncate font-mono">{r.video_url}</p>
                                    </div>
                                    <button
                                        onClick={() => toggleActive(r)}
                                        className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-full ${r.is_active ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-500"}`}
                                        data-testid={`reel-toggle-${r.id}`}
                                    >
                                        {r.is_active ? "LIVE" : "Hidden"}
                                    </button>
                                    <button
                                        onClick={() => removeReel(r.id)}
                                        className="text-[#E31837] hover:bg-red-50 p-2 rounded-lg"
                                        data-testid={`reel-delete-${r.id}`}
                                        aria-label="Remove"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* === ADVANCED: Graph API token (optional) === */}
            <details className="bike-card p-6 mb-5">
                <summary className="cursor-pointer font-display font-bold text-base flex items-center gap-2 select-none">
                    <ShieldCheck size={16} className={data.has_token ? "text-emerald-500" : "text-zinc-400"} />
                    Advanced · Instagram Graph API Token (Optional)
                </summary>
                <div className="mt-5">
                    <p className="text-xs text-[#7a7a84] mb-4">
                        Only needed if you want to <strong>auto-sync</strong> all reels from your account without pasting URLs. Requires a Meta Business app + long-lived token.
                    </p>
                    <p className="text-sm mb-4">
                        Status: {data.has_token
                            ? <span className="text-emerald-600 font-bold">Operational — @{data.instagram_account_username}</span>
                            : <span className="text-zinc-500">No active token · Pasting URLs above is recommended</span>}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <TextField label="Instagram Account Username" value={username} onChange={setUsername} />
                        <TextField label="Token Expiry (ISO date)" value={expiry} onChange={setExpiry} />
                        <div className="md:col-span-2">
                            <label className="label">Access Token (leave blank to keep current)</label>
                            <input
                                type="password"
                                className="input font-mono"
                                value={token}
                                placeholder={data.has_token ? `Current: ${data.access_token_masked}` : "Paste long-lived token"}
                                onChange={(e) => setToken(e.target.value)}
                                data-testid="ig-token-input"
                            />
                        </div>
                    </div>

                    <div className="mt-5 flex gap-3 flex-wrap">
                        <button onClick={save} disabled={saving} className="btn btn-primary btn-sm" data-testid="ig-save">
                            {saving ? "Saving…" : "Save Token"}
                        </button>
                        <button onClick={probe} className="btn btn-white btn-sm" data-testid="ig-probe">
                            <RefreshCw size={14} /> Probe Live Stream
                        </button>
                    </div>

                    {streamProbe && (
                        <div className="mt-4 p-3 bg-zinc-50 border border-zinc-200 rounded-lg text-xs">
                            Source: <span className={`font-bold ${streamProbe.source === "instagram" ? "text-emerald-600" : "text-amber-600"}`}>{streamProbe.source}</span>
                            {" · "}Items: <span className="font-bold">{streamProbe.items?.length || 0}</span>
                        </div>
                    )}
                </div>
            </details>
        </div>
    );
};

/* ===== YouTube Hub Admin Module ===== */
const YouTubeHubModule = () => {
    const [videos, setVideos] = useState([]);
    const [url, setUrl] = useState("");
    const [title, setTitle] = useState("");
    const [adding, setAdding] = useState(false);

    const ytShortcode = (u) => {
        if (!u) return null;
        const m = u.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{11})/);
        return m ? m[1] : null;
    };

    const load = async () => {
        const r = await api.get("/videos?section=youtube");
        const items = (r.data || []).sort((a, b) => (b.created_at || "").localeCompare(a.created_at || ""));
        setVideos(items);
    };
    useEffect(() => { load(); }, []);

    const add = async () => {
        const code = ytShortcode(url);
        if (!code) return toast.error("Invalid YouTube URL — supported: youtube.com/watch?v=…, youtu.be/…, youtube.com/shorts/…");
        if (videos.length >= 10) return toast.error("Maximum 10 videos allowed. Delete one first.");
        setAdding(true);
        try {
            await api.post("/admin/videos", {
                title: title.trim() || "Servall Video",
                youtube_url: url.trim(),
                video_url: "",
                thumbnail: "",
                is_active: true,
                section: "youtube",
            });
            toast.success("Video added · live on homepage");
            setUrl(""); setTitle("");
            await load();
        } catch { toast.error("Failed to add video"); }
        finally { setAdding(false); }
    };

    const toggle = async (v) => {
        await api.put(`/admin/videos/${v.id}`, { ...v, is_active: !v.is_active });
        toast.success(v.is_active ? "Hidden from homepage" : "Live on homepage");
        await load();
    };

    const remove = async (id) => {
        if (!window.confirm("Delete this YouTube video?")) return;
        await api.delete(`/admin/videos/${id}`);
        toast.success("Removed");
        await load();
    };

    const updateTitle = async (v, newTitle) => {
        await api.put(`/admin/videos/${v.id}`, { ...v, title: newTitle });
        await load();
    };

    return (
        <div data-testid="admin-youtube-hub">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                <div>
                    <h1 className="font-display font-bold text-3xl">YouTube Hub</h1>
                    <p className="text-sm text-[#7a7a84] mt-1">Paste YouTube URLs — they embed directly on the homepage. Latest first. Max 10.</p>
                </div>
                <span className="text-xs px-3 py-1 rounded-full bg-[#E31837]/10 text-[#E31837] font-black">{videos.length} / 10</span>
            </div>

            <div className="bike-card p-6 mb-5 border-2 border-[#E31837]/20">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                    <div className="md:col-span-7">
                        <label className="label">YouTube URL</label>
                        <input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            placeholder="https://www.youtube.com/watch?v=…  or  https://youtu.be/…"
                            className="input"
                            data-testid="yt-url-input"
                        />
                    </div>
                    <div className="md:col-span-3">
                        <label className="label">Title (optional)</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Auto title"
                            className="input"
                            data-testid="yt-title-input"
                        />
                    </div>
                    <div className="md:col-span-2 flex items-end">
                        <button
                            onClick={add}
                            disabled={adding || videos.length >= 10}
                            className="btn btn-primary w-full justify-center"
                            data-testid="yt-add-btn"
                        >
                            <Plus size={14} /> {adding ? "Adding…" : "Add"}
                        </button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {videos.length === 0 ? (
                    <p className="col-span-full text-center text-zinc-400 py-12">No YouTube videos yet. Paste a URL above to get started.</p>
                ) : videos.map((v) => {
                    const code = ytShortcode(v.youtube_url);
                    return (
                        <div key={v.id} className="bike-card overflow-hidden" data-testid={`yt-row-${v.id}`}>
                            <div className="aspect-video bg-zinc-900 relative">
                                {code ? (
                                    <iframe className="w-full h-full" src={`https://www.youtube.com/embed/${code}`} title={v.title} loading="lazy" allowFullScreen />
                                ) : (
                                    <div className="text-white text-xs flex items-center justify-center h-full">Invalid URL</div>
                                )}
                            </div>
                            <div className="p-4 space-y-2">
                                <input
                                    type="text"
                                    defaultValue={v.title}
                                    onBlur={(e) => e.target.value !== v.title && updateTitle(v, e.target.value)}
                                    className="input text-sm font-bold"
                                    data-testid={`yt-title-${v.id}`}
                                />
                                <p className="text-[10px] text-zinc-400 font-mono truncate">{v.youtube_url}</p>
                                <div className="flex gap-2 pt-1">
                                    <button onClick={() => toggle(v)} className={`text-[10px] font-black uppercase px-3 py-1.5 rounded-full ${v.is_active ? "bg-emerald-100 text-emerald-700" : "bg-zinc-100 text-zinc-500"}`} data-testid={`yt-toggle-${v.id}`}>
                                        {v.is_active ? "LIVE" : "Hidden"}
                                    </button>
                                    <button onClick={() => remove(v.id)} className="ml-auto text-[#E31837] hover:bg-red-50 p-1.5 rounded" data-testid={`yt-delete-${v.id}`}><Trash2 size={14} /></button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* ===== Contact Messages Module ===== */
const ManageMessages = () => {
    const [data, setData] = useState({ items: [], unread_count: 0, total: 0 });
    const [filter, setFilter] = useState("all"); // all | unread | read
    const [q, setQ] = useState("");
    const [selected, setSelected] = useState(null);
    const [loading, setLoading] = useState(true);

    const load = async () => {
        setLoading(true);
        try {
            const params = {};
            if (filter !== "all") params.status = filter;
            if (q.trim()) params.q = q.trim();
            const { data } = await api.get("/admin/messages", { params });
            setData(data);
        } finally { setLoading(false); }
    };

    useEffect(() => { load(); /* eslint-disable-next-line */ }, [filter]);

    const markRead = async (m) => {
        const status = m.status === "read" ? "unread" : "read";
        await api.put(`/admin/messages/${m.id}`, { status });
        toast.success(`Marked ${status}`);
        if (selected?.id === m.id) setSelected({ ...selected, status });
        await load();
    };

    const remove = async (m) => {
        if (!window.confirm(`Delete message from ${m.name}?`)) return;
        await api.delete(`/admin/messages/${m.id}`);
        toast.success("Deleted");
        if (selected?.id === m.id) setSelected(null);
        await load();
    };

    const formatDate = (iso) => {
        try { return new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
        catch { return iso; }
    };

    return (
        <div data-testid="admin-messages-page">
            <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
                <div>
                    <h1 className="font-display font-bold text-3xl flex items-center gap-3">
                        Contact Messages
                        {data.unread_count > 0 && <span className="bg-[#E31837] text-white text-xs font-black px-2.5 py-1 rounded-full">{data.unread_count} new</span>}
                    </h1>
                    <p className="text-sm text-[#7a7a84] mt-1">Submissions from the public Contact Us page. Total: {data.total}</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 mb-4 items-center">
                {[
                    { k: "all", label: "All" },
                    { k: "unread", label: "Unread" },
                    { k: "read", label: "Read" },
                ].map((f) => (
                    <button
                        key={f.k}
                        onClick={() => setFilter(f.k)}
                        className={`px-3 py-1.5 rounded-full text-xs font-black uppercase tracking-wider transition ${filter === f.k ? "bg-[#E31837] text-white" : "bg-zinc-100 text-[#0A2540] hover:bg-zinc-200"}`}
                        data-testid={`msg-filter-${f.k}`}
                    >
                        {f.label}
                    </button>
                ))}
                <div className="relative ml-auto">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
                    <input
                        type="text"
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && load()}
                        placeholder="Search name, email, subject…"
                        className="input pl-9 w-64"
                        data-testid="msg-search"
                    />
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* List */}
                <div className="lg:col-span-5 bike-card p-0 overflow-hidden max-h-[70vh] overflow-y-auto">
                    {loading ? (
                        <p className="p-6 text-zinc-500">Loading…</p>
                    ) : data.items.length === 0 ? (
                        <p className="p-6 text-zinc-500">No messages found.</p>
                    ) : (
                        data.items.map((m) => (
                            <button
                                key={m.id}
                                onClick={() => { setSelected(m); if (m.status === "unread") markRead(m); }}
                                className={`w-full text-left px-4 py-3 border-b border-zinc-100 hover:bg-zinc-50 transition flex items-start gap-3 ${selected?.id === m.id ? "bg-[#F4F6F8]" : ""}`}
                                data-testid={`msg-row-${m.id}`}
                            >
                                <span className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${m.status === "unread" ? "bg-[#E31837]" : "bg-zinc-300"}`} />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className={`font-bold text-sm text-[#0A2540] truncate ${m.status === "unread" ? "" : "opacity-70"}`}>{m.name}</p>
                                        <p className="text-[10px] text-zinc-400 flex-shrink-0">{formatDate(m.created_at).split(",")[0]}</p>
                                    </div>
                                    <p className="text-xs text-zinc-500 truncate">{m.email}</p>
                                    <p className="text-xs text-[#0A2540] truncate mt-1 font-semibold">{m.subject}</p>
                                </div>
                            </button>
                        ))
                    )}
                </div>

                {/* Detail */}
                <div className="lg:col-span-7">
                    {selected ? (
                        <div className="bike-card p-6 space-y-4" data-testid="msg-detail">
                            <div className="flex items-start justify-between flex-wrap gap-3">
                                <div>
                                    <h2 className="font-display font-bold text-xl text-[#0A2540]">{selected.subject}</h2>
                                    <p className="text-xs text-zinc-500 mt-1">From <span className="font-bold text-[#0A2540]">{selected.name}</span> &lt;{selected.email}&gt;</p>
                                    <p className="text-xs text-zinc-400 mt-0.5">{formatDate(selected.created_at)}</p>
                                </div>
                                <div className="flex gap-2">
                                    <button onClick={() => markRead(selected)} className="btn btn-white btn-sm" data-testid="msg-toggle-read">
                                        <Eye size={14} /> Mark {selected.status === "read" ? "Unread" : "Read"}
                                    </button>
                                    <a href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject)}`} className="btn btn-primary btn-sm" data-testid="msg-reply">
                                        <Mail size={14} /> Reply
                                    </a>
                                    <button onClick={() => remove(selected)} className="btn btn-sm bg-red-50 text-[#E31837] border border-red-200" data-testid="msg-delete">
                                        <Trash2 size={14} /> Delete
                                    </button>
                                </div>
                            </div>
                            <div className="border-t border-zinc-100 pt-4">
                                <p className="text-sm text-[#0A2540] leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                            </div>
                            <p className="text-[11px] text-zinc-400 pt-2 border-t border-zinc-100">
                                Consent: {selected.consent ? <span className="text-emerald-600 font-bold">Yes</span> : <span className="text-zinc-500">Not given</span>}
                            </p>
                        </div>
                    ) : (
                        <div className="bike-card p-10 text-center text-zinc-400">
                            <Mail size={32} className="mx-auto mb-2 opacity-40" />
                            <p>Select a message to view details</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

/* ===== Main wrapper with role guard ===== */
const AdminPanel = () => {
    const { user, loading } = useAuth();
    if (loading) return <div className="p-10">Loading…</div>;
    if (!user) return <Navigate to="/login" replace />;
    if (user.role !== "admin") return (
        <div className="container-x py-20 text-center" data-testid="admin-denied">
            <h2 className="font-display font-bold text-3xl">Access Denied</h2>
            <p className="text-[#4a4a52] mt-2">You need admin privileges to view this page.</p>
            <Link to="/" className="btn btn-primary mt-5">Back to Home</Link>
        </div>
    );

    return (
        <div className="flex min-h-screen bg-[#fafafa]" data-testid="admin-panel">
            <Sidebar />
            <main className="flex-1 p-6 md:p-10 overflow-x-hidden">
                <Routes>
                    <Route index element={<Dashboard />} />
                    <Route path="bikes" element={<ManageBikes />} />
                    <Route path="news" element={<ManageNews />} />
                    <Route path="dealers" element={<ManageDealers />} />
                    <Route path="videos" element={<ManageVideos />} />
                    <Route path="youtube" element={<YouTubeHubModule />} />
                    <Route path="messages" element={<ManageMessages />} />
                    <Route path="cms" element={<SiteCMS />} />
                    <Route path="instagram" element={<InstagramSettingsModule />} />
                    <Route path="leads" element={<Leads />} />
                    <Route path="settings" element={<SettingsPage />} />
                </Routes>
            </main>
        </div>
    );
};

export default AdminPanel;
