import React, { createContext, useContext, useEffect, useState } from "react";
import api from "@/lib/api";

const SettingsContext = createContext(null);

export const SettingsProvider = ({ children }) => {
    const [settings, setSettings] = useState(null);

    const load = async () => {
        try {
            const { data } = await api.get("/settings");
            setSettings(data);
        } catch (e) {
            console.error("settings load failed", e);
        }
    };

    useEffect(() => { load(); }, []);

    return (
        <SettingsContext.Provider value={{ settings, reload: load }}>
            {children}
        </SettingsContext.Provider>
    );
};

export const useSettings = () => useContext(SettingsContext);
