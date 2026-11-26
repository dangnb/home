"use client";

import React from "react";

interface LanguageTabsProps {
    languages: string[];
    activeLang: string;
    onTabChange: (lang: string) => void;
    labels?: Record<string, string>;
    defaultLang?: string;
}

export default function LanguageTabs({
    languages,
    activeLang,
    onTabChange,
    labels,
    defaultLang = "vi",
}: LanguageTabsProps) {
    return (
        <div className="admin-lang-tabs" role="tablist" aria-label="Chọn ngôn ngữ nhập liệu">
            {languages.map((lang) => {
                const isActive = activeLang === lang;
                const displayName = labels?.[lang] || lang.toUpperCase();
                return (
                    <button
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        key={lang}
                        onClick={() => onTabChange(lang)}
                        className={`admin-lang-tab ${isActive ? "is-active" : ""}`}
                    >
                        <i className="ph ph-translate"></i>
                        <span>{displayName}</span>
                        {lang === defaultLang && <span className="admin-lang-default-tag">Mặc định</span>}
                    </button>
                );
            })}
        </div>
    );
}
