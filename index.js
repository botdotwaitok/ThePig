import { extension_settings, getContext } from '../../../extensions.js';
import { saveSettingsDebounced, eventSource, event_types } from '../../../../script.js';

const SCRIPT_ID = "The_Pig";
const SETTING_KEY = "The_Pig";

const HARDCODED_MESSAGE = "猪猪提醒你，是时候鬼面一下啦！";

const defaultSettings = {
    threshold: 2, 
};

let hasTriggered = false;

function loadSettings() {
    const stored = extension_settings[SETTING_KEY] || {};
    const merged = { ...defaultSettings, ...stored };
    extension_settings[SETTING_KEY] = merged;
    return merged;
}

function countTokensFromData(rawData) {
    try {
        let fullPrompt = "";
        
        if (rawData && Array.isArray(rawData.chat)) {
            fullPrompt = rawData.chat.map(m => (typeof m === 'string') ? m : (m.content || "")).join("\n");
        } else if (rawData && Array.isArray(rawData.messages)) {
            fullPrompt = rawData.messages.map(m => (typeof m === 'string') ? m : (m.content || "")).join("\n");
        } else if (Array.isArray(rawData)) {
            fullPrompt = rawData.map(m => (typeof m === 'string') ? m : (m.content || "")).join("\n");
        } else if (typeof rawData === 'string') {
            fullPrompt = rawData;
        }

        if (!fullPrompt) return 0;

        if (typeof SillyTavern !== 'undefined' && SillyTavern.getContext) {
            const context = SillyTavern.getContext();
            if (typeof context.getTokenCount === 'function') {
                const preciseCount = context.getTokenCount(fullPrompt);
                return preciseCount;
            }
        }
        return Math.floor(fullPrompt.length / 2.7);
    } catch (e) {
        console.error("[The Pig] Error:", e);
        return 0;
    }
}

function checkTokenTrap(tokenCount) {
    const settings = loadSettings();
    const limit = settings.threshold * 10000;

    if (tokenCount > limit) {
        triggerTrap(tokenCount, limit);
        hasTriggered = true;
    } else {
        hasTriggered = false;
    }
}

function triggerTrap(current, limit) {
    const msg = `${HARDCODED_MESSAGE}\n\n 当前Token: ${current}`;

    toastr.error(
        msg, 
        "🐷 门徒伏击", 
        {
            timeOut: 0,
            extendedTimeOut: 0,
            closeButton: true,
            tapToDismiss: false,
            progressBar: true,
            newestOnTop: true,
            escapeHtml: true 
        }
    );
}

function buildUI() {
    const settings = loadSettings();
    
    const styleBlock = `
    <style>
        .pig-wrapper { padding: 5px; }
        .pig-input-group { display: flex; align-items: center; justify-content: space-between; background: rgba(0,0,0,0.2); padding: 10px; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1); }
        .pig-label { font-weight: bold; }
        .pig-input { width: 80px; text-align: center; background: rgba(0, 0, 0, 0.3); border: 1px solid #555; border-radius: 4px; padding: 5px; color: var(--SmartThemeBodyColor); }
        .pig-input:focus { border-color: var(--SmartThemeQuoteColor); outline: none; }
    </style>
    `;

    const html = `
    ${styleBlock}
    <div class="the-pig-settings">
        <div class="inline-drawer">
            <div class="inline-drawer-toggle inline-drawer-header">
                <b>🐷 The Pig 下颚撕裂器</b>
                <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
            </div>
            <div class="inline-drawer-content pig-wrapper">
                <div class="pig-input-group">
                    <span class="pig-label">警报阈值 (万 Token)</span>
                    <input type="number" id="pig_threshold" class="pig-input" step="0.1" value="${settings.threshold}">
                </div>
                <div style="margin-top: 5px; font-size: 0.8em; opacity: 0.6; text-align: right;">
                    * 修改数值自动保存，超标即报警
                </div>
            </div>
        </div>
    </div>
    `;

    $("#extensions_settings").append(html);

    $("#pig_threshold").on('input change', function() {
        const val = parseFloat($(this).val());
        if (!isNaN(val) && val > 0) {
            extension_settings[SETTING_KEY].threshold = val;
            saveSettingsDebounced(); 
            console.log("[The Pig] 设置已自动保存:", val);
        }
    });
}

jQuery(async () => {
    $(".the-pig-settings").remove();
    buildUI();

    eventSource.on('chat_completion_prompt_ready', (data) => {
        const count = countTokensFromData(data);
        checkTokenTrap(count);
    });
    
    console.log("[The Pig 🐷] 已加载。");
});