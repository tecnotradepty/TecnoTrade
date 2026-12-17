"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BadgeDollarSign,
  Battery,
  Check,
  ChevronDown,
  ChevronUp,
  HardDrive,
  Layers,
  MessageCircle,
  Radio,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Wrench,
} from "lucide-react";

import { AndroidIcon, AppleIcon } from "@/components/BrandIcons";

interface SellPhoneSectionProps {
  whatsappNumber: string;
}

const STORAGE_OPTIONS = ["128 GB", "256 GB", "512 GB", "1 TB", "64 GB", "Otro"];

const SIM_OPTIONS = [
  { label: "Chip Físico (Nano SIM)", desc: "Ranura SIM tradicional" },
  { label: "Solo eSIM (Digital)", desc: "Sin ranura física (modelos americanos)" },
  { label: "Ambos (eSIM + Chip Físico)", desc: "Dual SIM" },
];

const CONDITION_SCALE = [
  { level: "5", title: "5 / 5 — Impecable", desc: "Como nuevo, sin detalles, pantalla y marco 10/10" },
  { level: "4", title: "4 / 5 — Excelente", desc: "Marcas mínimas casi imperceptibles por uso de funda" },
  { level: "3", title: "3 / 5 — Buen estado", desc: "Rayoncitos leves normales del uso diario" },
  { level: "2", title: "2 / 5 — Regular", desc: "Marcas visibles, desgaste en marco o rayones" },
  { level: "1", title: "1 / 5 — Deteriorado", desc: "Con golpes fuertes, raspones o trizadura" },
];

export default function SellPhoneSection({ whatsappNumber }: SellPhoneSectionProps) {
  const [deviceType, setDeviceType] = useState<"iphone" | "android" | null>(null);
  const [deviceName, setDeviceName] = useState("");
  const [storage, setStorage] = useState<string>("");
  const [customStorage, setCustomStorage] = useState("");
  const [isStorageOpen, setIsStorageOpen] = useState(false);
  const [batteryHealth, setBatteryHealth] = useState("");
  const [simType, setSimType] = useState<string>("");
  const [isSimOpen, setIsSimOpen] = useState(false);
  const [conditionLevel, setConditionLevel] = useState<string>("");
  const [isConditionOpen, setIsConditionOpen] = useState(false);
  const [conditionNotes, setConditionNotes] = useState("");
  const [replacedPartsText, setReplacedPartsText] = useState("");
  const [issuesText, setIssuesText] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [flashingFieldId, setFlashingFieldId] = useState<string | null>(null);
  const flashTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    };
  }, []);

  const selectedConditionObj = CONDITION_SCALE.find((c) => c.level === conditionLevel);

  const clearError = (key: string) => {
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleReset = () => {
    setDeviceType(null);
    setDeviceName("");
    setStorage("");
    setCustomStorage("");
    setIsStorageOpen(false);
    setBatteryHealth("");
    setSimType("");
    setIsSimOpen(false);
    setConditionLevel("");
    setIsConditionOpen(false);
    setConditionNotes("");
    setReplacedPartsText("");
    setIssuesText("");
    setOwnerName("");
    setErrors({});
    setFlashingFieldId(null);
  };

  const triggerFieldFlash = (containerId: string) => {
    if (flashTimerRef.current) clearTimeout(flashTimerRef.current);
    setFlashingFieldId(null);
    requestAnimationFrame(() => {
      setFlashingFieldId(containerId);
      flashTimerRef.current = setTimeout(() => {
        setFlashingFieldId((curr) => (curr === containerId ? null : curr));
      }, 1750);
    });
  };

  const handleSendToWhatsApp = () => {
    const newErrors: Record<string, string> = {};

    if (!deviceType) {
      newErrors.deviceType = "Selecciona si es iPhone o Android";
    }
    if (!deviceName.trim()) {
      newErrors.deviceName = "Escribe el nombre o modelo de tu equipo";
    }
    if (!storage) {
      newErrors.storage = "Selecciona la capacidad de almacenamiento";
    } else if (storage === "Otro" && !customStorage.trim()) {
      newErrors.storage = "Especifica la capacidad en el campo de texto";
    }
    if (deviceType === "iphone" && !batteryHealth.trim()) {
      newErrors.batteryHealth = "Escribe el porcentaje de salud de batería";
    }
    if (!simType) {
      newErrors.simType = "Selecciona si es eSIM o Chip físico";
    }
    if (!conditionLevel) {
      newErrors.conditionLevel = "Selecciona el estado físico del 1 al 5";
    }
    if (!replacedPartsText.trim()) {
      newErrors.replacedPartsText = "Indica si tiene piezas cambiadas o escribe 'Ninguna'";
    }
    if (!issuesText.trim()) {
      newErrors.issuesText = "Menciona si tiene algún problema o escribe 'Ninguno'";
    }

    setErrors(newErrors);

    const orderedFields = [
      { key: "deviceType", containerId: "field-device-type", inputId: undefined },
      { key: "deviceName", containerId: "field-device-name", inputId: "sell-device-name-input" },
      {
        key: "storage",
        containerId: "field-storage",
        inputId: storage === "Otro" ? "sell-custom-storage-input" : undefined,
      },
      { key: "batteryHealth", containerId: "field-battery", inputId: "sell-battery-input" },
      { key: "simType", containerId: "field-sim", inputId: undefined },
      { key: "conditionLevel", containerId: "field-condition", inputId: undefined },
      {
        key: "replacedPartsText",
        containerId: "field-replaced",
        inputId: "sell-replaced-parts-input",
      },
      { key: "issuesText", containerId: "field-issues", inputId: "sell-issues-input" },
    ];

    const firstFailedField = orderedFields.find((f) => newErrors[f.key]);

    if (firstFailedField) {
      const containerEl = document.getElementById(firstFailedField.containerId);
      if (containerEl) {
        containerEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      triggerFieldFlash(firstFailedField.containerId);

      if (firstFailedField.inputId) {
        const inputEl = document.getElementById(firstFailedField.inputId);
        if (inputEl) {
          setTimeout(() => inputEl.focus(), 350);
        }
      }
      return;
    }

    const finalStorage = storage === "Otro" ? customStorage.trim() : storage;
    const finalBattery = deviceType === "iphone" ? batteryHealth.trim() : null;
    const platformLabel = deviceType === "iphone" ? "iPhone" : "Android";

    const lines = [
      "*Vende tu equipo · Cotización*",
      `• Equipo: ${deviceName.trim()} (${platformLabel}, ${finalStorage})`,
    ];

    if (deviceType === "iphone" && finalBattery) {
      lines.push(
        `• Batería: ${finalBattery.includes("%") ? finalBattery : `${finalBattery}%`}`
      );
    }

    lines.push(`• SIM: ${simType}`);
    lines.push(
      `• Estado físico: ${conditionLevel}/5${
        conditionNotes.trim() ? ` (${conditionNotes.trim()})` : ""
      }`
    );
    lines.push(`• Piezas cambiadas: ${replacedPartsText.trim()}`);
    lines.push(`• Fallas: ${issuesText.trim()}`);

    if (ownerName.trim()) {
      lines.push(`• Cliente: ${ownerName.trim()}`);
    }

    window.open(
      `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(lines.join("\n"))}`,
      "_blank"
    );
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Cabecera */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-3xl font-bold text-[#14171F] tracking-tight">
            Vende tu equipo
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Cotización directa por WhatsApp para pago en efectivo o abono por otro equipo.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-[#1B57F2] bg-white border border-slate-200 px-3.5 py-2 rounded-full transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Limpiar</span>
        </button>
      </div>

      {/* Tarjeta del formulario */}
      <div className="bg-white border border-slate-200/80 rounded-2xl sm:rounded-3xl p-5 sm:p-8 space-y-5">
        {/* 1. Sistema Operativo */}
        <div id="field-device-type" className="scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-2">
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Sistema operativo <span className="text-red-500">*</span>
            </label>
            {errors.deviceType && (
              <span className="text-xs text-red-600 font-medium">
                {errors.deviceType}
              </span>
            )}
          </div>

          <div
            className={`grid grid-cols-2 gap-2.5 p-1 -m-1 rounded-2xl transition-all ${
              flashingFieldId === "field-device-type"
                ? "animate-red-flash ring-2 ring-red-500"
                : errors.deviceType
                ? "ring-1 ring-red-400 bg-red-50/30"
                : ""
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setDeviceType("iphone");
                clearError("deviceType");
              }}
              className={`p-3.5 rounded-xl border flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
                deviceType === "iphone"
                  ? "bg-[#14171F] border-[#14171F] text-white"
                  : "bg-[#FAFBFD] border-slate-200 text-[#14171F] hover:border-slate-300"
              }`}
            >
              <AppleIcon className="w-5 h-5 shrink-0" />
              <div className="text-left leading-tight">
                <span className="font-semibold text-sm block">iPhone</span>
                <span
                  className={`text-[11px] block ${
                    deviceType === "iphone" ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  Apple
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setDeviceType("android");
                clearError("deviceType");
                clearError("batteryHealth");
              }}
              className={`p-3.5 rounded-xl border flex items-center justify-center gap-2.5 transition-colors cursor-pointer ${
                deviceType === "android"
                  ? "bg-[#14171F] border-[#14171F] text-white"
                  : "bg-[#FAFBFD] border-slate-200 text-[#14171F] hover:border-slate-300"
              }`}
            >
              <AndroidIcon className="w-5 h-5 shrink-0 text-[#3DDC84]" />
              <div className="text-left leading-tight">
                <span className="font-semibold text-sm block">Android</span>
                <span
                  className={`text-[11px] block ${
                    deviceType === "android" ? "text-slate-300" : "text-slate-500"
                  }`}
                >
                  Samsung, Xiaomi, etc.
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* 2. Nombre del equipo */}
        <div id="field-device-name" className="scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
            <label
              htmlFor="sell-device-name-input"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Nombre de equipo <span className="text-red-500">*</span>
            </label>
            {errors.deviceName && (
              <span className="text-xs text-red-600 font-medium">
                {errors.deviceName}
              </span>
            )}
          </div>

          <div
            className={`bg-[#F0F2F5] border focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1B57F2]/20 rounded-xl px-3.5 py-3 flex items-center gap-2.5 transition-all ${
              flashingFieldId === "field-device-name"
                ? "animate-red-flash border-red-500 ring-2 ring-red-500"
                : errors.deviceName
                ? "border-red-400 bg-red-50/30"
                : "border-transparent focus-within:border-slate-300"
            }`}
          >
            <Smartphone className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              id="sell-device-name-input"
              type="text"
              value={deviceName}
              onChange={(e) => {
                setDeviceName(e.target.value);
                clearError("deviceName");
              }}
              placeholder={
                deviceType === "iphone"
                  ? "Ej: iPhone 14 Pro Max"
                  : deviceType === "android"
                  ? "Ej: Galaxy S24 Ultra, Xiaomi 13T..."
                  : "Ej: iPhone 13, Galaxy S23..."
              }
              className="w-full bg-transparent text-sm text-[#14171F] focus:outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* 3. Almacenamiento */}
        <div id="field-storage" className="relative scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Espacio de almacenamiento <span className="text-red-500">*</span>
            </label>
            {errors.storage && (
              <span className="text-xs text-red-600 font-medium">{errors.storage}</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsStorageOpen((prev) => !prev);
              setIsSimOpen(false);
              setIsConditionOpen(false);
            }}
            className={`w-full bg-white border rounded-xl px-3.5 py-3 flex items-center justify-between text-left transition-all cursor-pointer hover:border-slate-300 ${
              flashingFieldId === "field-storage"
                ? "animate-red-flash border-red-500 ring-2 ring-red-500"
                : errors.storage
                ? "border-red-400 bg-red-50/30"
                : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <HardDrive className="w-4 h-4 text-slate-400 shrink-0" />
              <span
                className={`text-sm truncate ${
                  storage ? "font-medium text-[#14171F]" : "text-slate-400"
                }`}
              >
                {storage
                  ? storage === "Otro" && customStorage.trim()
                    ? customStorage.trim()
                    : storage
                  : "Seleccionar capacidad (128, 256, 512, 1 TB)"}
              </span>
            </div>
            {isStorageOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            )}
          </button>

          {isStorageOpen && (
            <div className="absolute top-full left-0 right-0 z-30 mt-1.5 p-2.5 rounded-xl bg-white border border-slate-200 shadow-lg animate-scaleIn space-y-2">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                {STORAGE_OPTIONS.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => {
                      setStorage(opt);
                      clearError("storage");
                      if (opt !== "Otro") setIsStorageOpen(false);
                    }}
                    className={`px-3 py-2.5 rounded-lg text-xs font-medium transition-colors cursor-pointer flex items-center justify-between ${
                      storage === opt
                        ? "bg-[#1B57F2] text-white"
                        : "bg-[#F4F5F7] text-slate-700 hover:bg-slate-200/80"
                    }`}
                  >
                    <span>{opt}</span>
                    {storage === opt && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>

              {storage === "Otro" && (
                <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                  <input
                    id="sell-custom-storage-input"
                    type="text"
                    value={customStorage}
                    onChange={(e) => {
                      setCustomStorage(e.target.value);
                      clearError("storage");
                    }}
                    placeholder="Ej: 32 GB, 2 TB..."
                    className="flex-1 bg-[#F0F2F5] px-3 py-2 rounded-lg text-xs text-[#14171F] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#1B57F2]/20"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (customStorage.trim()) setIsStorageOpen(false);
                    }}
                    className="bg-[#14171F] text-white px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer"
                  >
                    Listo
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 4. Salud de batería (solo iPhone) */}
        {deviceType === "iphone" && (
          <div id="field-battery" className="animate-fadeIn scroll-mt-28">
            <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
              <label
                htmlFor="sell-battery-input"
                className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
              >
                Salud de batería (%) <span className="text-red-500">*</span>
              </label>
              {errors.batteryHealth && (
                <span className="text-xs text-red-600 font-medium">
                  {errors.batteryHealth}
                </span>
              )}
            </div>

            <div
              className={`bg-[#F0F2F5] border focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1B57F2]/20 rounded-xl px-3.5 py-3 flex items-center gap-2.5 transition-all ${
                flashingFieldId === "field-battery"
                  ? "animate-red-flash border-red-500 ring-2 ring-red-500"
                  : errors.batteryHealth
                  ? "border-red-400 bg-red-50/30"
                  : "border-transparent focus-within:border-slate-300"
              }`}
            >
              <Battery className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                id="sell-battery-input"
                type="text"
                value={batteryHealth}
                onChange={(e) => {
                  setBatteryHealth(e.target.value);
                  clearError("batteryHealth");
                }}
                placeholder="Ej: 87% o 100%"
                className="w-full bg-transparent text-sm text-[#14171F] focus:outline-none placeholder:text-slate-400"
              />
            </div>
          </div>
        )}

        {/* 5. eSIM o Chip */}
        <div id="field-sim" className="relative scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Tipo de SIM / conectividad <span className="text-red-500">*</span>
            </label>
            {errors.simType && (
              <span className="text-xs text-red-600 font-medium">{errors.simType}</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsSimOpen((prev) => !prev);
              setIsStorageOpen(false);
              setIsConditionOpen(false);
            }}
            className={`w-full bg-white border rounded-xl px-3.5 py-3 flex items-center justify-between text-left transition-all cursor-pointer hover:border-slate-300 ${
              flashingFieldId === "field-sim"
                ? "animate-red-flash border-red-500 ring-2 ring-red-500"
                : errors.simType
                ? "border-red-400 bg-red-50/30"
                : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Radio className="w-4 h-4 text-slate-400 shrink-0" />
              <span
                className={`text-sm truncate ${
                  simType ? "font-medium text-[#14171F]" : "text-slate-400"
                }`}
              >
                {simType || "Seleccionar si es eSIM o chip físico"}
              </span>
            </div>
            {isSimOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            )}
          </button>

          {isSimOpen && (
            <div className="absolute top-full left-0 right-0 z-30 mt-1.5 p-2 rounded-xl bg-white border border-slate-200 shadow-lg animate-scaleIn space-y-1">
              {SIM_OPTIONS.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setSimType(item.label);
                    clearError("simType");
                    setIsSimOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer flex items-center justify-between ${
                    simType === item.label
                      ? "bg-[#1B57F2] text-white"
                      : "hover:bg-[#F4F5F7] text-[#14171F]"
                  }`}
                >
                  <div>
                    <span className="font-medium text-xs sm:text-sm block">
                      {item.label}
                    </span>
                    <span
                      className={`text-[11px] block ${
                        simType === item.label ? "text-blue-100" : "text-slate-500"
                      }`}
                    >
                      {item.desc}
                    </span>
                  </div>
                  {simType === item.label && <Check className="w-4 h-4 shrink-0" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* 6. Estado físico (1 al 5) */}
        <div id="field-condition" className="relative scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
            <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Estado físico (1 al 5) <span className="text-red-500">*</span>
            </label>
            {errors.conditionLevel && (
              <span className="text-xs text-red-600 font-medium">
                {errors.conditionLevel}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsConditionOpen((prev) => !prev);
              setIsStorageOpen(false);
              setIsSimOpen(false);
            }}
            className={`w-full bg-white border rounded-xl px-3.5 py-3 flex items-center justify-between text-left transition-all cursor-pointer hover:border-slate-300 ${
              flashingFieldId === "field-condition"
                ? "animate-red-flash border-red-500 ring-2 ring-red-500"
                : errors.conditionLevel
                ? "border-red-400 bg-red-50/30"
                : "border-slate-200"
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded-lg bg-[#14171F] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {conditionLevel ? `${conditionLevel}` : "—"}
              </span>
              <div className="min-w-0">
                {selectedConditionObj ? (
                  <>
                    <span className="text-sm font-medium text-[#14171F] block truncate">
                      {selectedConditionObj.title}
                    </span>
                    <span className="text-[11px] text-slate-500 block truncate">
                      {selectedConditionObj.desc}
                    </span>
                  </>
                ) : (
                  <span className="text-sm text-slate-400 block truncate">
                    Seleccionar estado estético (1 al 5)
                  </span>
                )}
              </div>
            </div>
            {isConditionOpen ? (
              <ChevronUp className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400 shrink-0 ml-2" />
            )}
          </button>

          {isConditionOpen && (
            <div className="absolute top-full left-0 right-0 z-30 mt-1.5 p-2 rounded-xl bg-white border border-slate-200 shadow-lg animate-scaleIn space-y-1">
              {CONDITION_SCALE.map((cond) => (
                <button
                  key={cond.level}
                  type="button"
                  onClick={() => {
                    setConditionLevel(cond.level);
                    clearError("conditionLevel");
                    setIsConditionOpen(false);
                  }}
                  className={`w-full px-3 py-2.5 rounded-lg text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    conditionLevel === cond.level
                      ? "bg-[#14171F] text-white"
                      : "hover:bg-[#F4F5F7] text-[#14171F]"
                  }`}
                >
                  <div>
                    <span className="font-medium text-xs sm:text-sm block">
                      {cond.title}
                    </span>
                    <span
                      className={`text-[11px] block ${
                        conditionLevel === cond.level
                          ? "text-slate-300"
                          : "text-slate-500"
                      }`}
                    >
                      {cond.desc}
                    </span>
                  </div>
                  {conditionLevel === cond.level && (
                    <Check className="w-4 h-4 shrink-0 text-emerald-400" />
                  )}
                </button>
              ))}
            </div>
          )}

          <div className="mt-2 bg-[#F0F2F5] border border-transparent focus-within:bg-white focus-within:border-slate-300 rounded-xl px-3.5 py-2.5 transition-all">
            <input
              type="text"
              value={conditionNotes}
              onChange={(e) => setConditionNotes(e.target.value)}
              placeholder="Detalle adicional (opcional: ej. incluye caja, cargador, cover)"
              className="w-full bg-transparent text-xs text-[#14171F] focus:outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* 7. Piezas cambiadas */}
        <div id="field-replaced" className="scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
            <label
              htmlFor="sell-replaced-parts-input"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              ¿Alguna pieza cambiada o reparada? <span className="text-red-500">*</span>
            </label>
            {errors.replacedPartsText && (
              <span className="text-xs text-red-600 font-medium">
                {errors.replacedPartsText}
              </span>
            )}
          </div>

          <div
            className={`bg-[#F0F2F5] border focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1B57F2]/20 rounded-xl px-3.5 py-3 flex items-center gap-2.5 transition-all ${
              flashingFieldId === "field-replaced"
                ? "animate-red-flash border-red-500 ring-2 ring-red-500"
                : errors.replacedPartsText
                ? "border-red-400 bg-red-50/30"
                : "border-transparent focus-within:border-slate-300"
            }`}
          >
            <Wrench className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              id="sell-replaced-parts-input"
              type="text"
              value={replacedPartsText}
              onChange={(e) => {
                setReplacedPartsText(e.target.value);
                clearError("replacedPartsText");
              }}
              placeholder="Ej: Ninguna, pantalla cambiada, batería..."
              className="w-full bg-transparent text-sm text-[#14171F] focus:outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* 8. Problemas o fallas */}
        <div id="field-issues" className="scroll-mt-28">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1.5">
            <label
              htmlFor="sell-issues-input"
              className="text-xs font-semibold text-slate-700 uppercase tracking-wider"
            >
              Mencionar algún problema o falla <span className="text-red-500">*</span>
            </label>
            {errors.issuesText && (
              <span className="text-xs text-red-600 font-medium">
                {errors.issuesText}
              </span>
            )}
          </div>

          <div
            className={`bg-[#F0F2F5] border focus-within:bg-white focus-within:ring-2 focus-within:ring-[#1B57F2]/20 rounded-xl px-3.5 py-3 flex items-center gap-2.5 transition-all ${
              flashingFieldId === "field-issues"
                ? "animate-red-flash border-red-500 ring-2 ring-red-500"
                : errors.issuesText
                ? "border-red-400 bg-red-50/30"
                : "border-transparent focus-within:border-slate-300"
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
            <input
              id="sell-issues-input"
              type="text"
              value={issuesText}
              onChange={(e) => {
                setIssuesText(e.target.value);
                clearError("issuesText");
              }}
              placeholder="Ej: Ninguno, Face ID no funciona, detalle en cámara..."
              className="w-full bg-transparent text-sm text-[#14171F] focus:outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* 9. Nombre opcional */}
        <div>
          <label
            htmlFor="sell-owner-name-input"
            className="text-xs font-medium text-slate-500 block mb-1.5"
          >
            Tu nombre o tienda (opcional)
          </label>
          <div className="bg-[#F0F2F5] border border-transparent focus-within:bg-white focus-within:border-slate-300 rounded-xl px-3.5 py-2.5 transition-all">
            <input
              id="sell-owner-name-input"
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Ej: David Pérez"
              className="w-full bg-transparent text-xs sm:text-sm text-[#14171F] focus:outline-none placeholder:text-slate-400"
            />
          </div>
        </div>

        {/* Botón de envío */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-xs text-slate-500">
            Al enviar se abrirá WhatsApp con tu ficha lista para recibir una oferta.
          </p>
          <button
            type="button"
            onClick={handleSendToWhatsApp}
            className="w-full sm:w-auto px-6 py-3.5 rounded-full bg-[#25D366] hover:bg-[#1EBE5D] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
          >
            <MessageCircle className="w-4.5 h-4.5 fill-current" />
            <span>Enviar cotización a WhatsApp</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Beneficios */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
          <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#1B57F2] mb-3 flex items-center justify-center">
            <BadgeDollarSign className="w-4.5 h-4.5" />
          </div>
          <h2 className="font-semibold text-sm text-[#14171F]">Pago inmediato</h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Efectivo o transferencia al revisar tu equipo en el local.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
          <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#1B57F2] mb-3 flex items-center justify-center">
            <Layers className="w-4.5 h-4.5" />
          </div>
          <h2 className="font-semibold text-sm text-[#14171F]">Trade-In (Abono)</h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Entrégalo como parte de pago para llevarte tu próximo equipo.
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
          <div className="w-9 h-9 rounded-xl bg-[#EEF4FF] text-[#1B57F2] mb-3 flex items-center justify-center">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <h2 className="font-semibold text-sm text-[#14171F]">Trato seguro</h2>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Atención directa en nuestro local en Mobile Hub Pty, Calle Ricardo Arias 5.
          </p>
        </div>
      </div>
    </div>
  );
}
