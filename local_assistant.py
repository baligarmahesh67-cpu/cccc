"""No-cost, deterministic crop guidance fallback for when hosted AI is unavailable."""
import re


_CROP_ALIASES = {
    "Paddy (Rice)": ("paddy", "rice", "ಭತ್ತ", "ಅಕ್ಕಿ"),
    "Finger Millet (Ragi)": ("ragi", "finger millet", "ರಾಗಿ"),
    "Maize": ("maize", "corn", "ಮೆಕ್ಕೆಜೋಳ"),
    "Pigeonpea (Red Gram / Tur)": ("pigeonpea", "red gram", "tur", "toor", "ತೊಗರಿ"),
    "Groundnut": ("groundnut", "peanut", "ಶೇಂಗಾ", "ಕಡಲೆಕಾಯಿ"),
    "Sorghum (Jowar)": ("sorghum", "jowar", "ಜೋಳ"),
    "Sunflower": ("sunflower", "ಸೂರ್ಯಕಾಂತಿ"),
    "Safflower": ("safflower", "ಕುಸುಬೆ"),
}


def _name(crop, language):
    return crop.get("name_kn") if language == "kn" else crop.get("name")


def _crop_for_question(message, crops):
    text = (message or "").casefold()
    for crop in crops:
        names = [crop.get("name", ""), crop.get("name_kn", "")]
        names.extend(_CROP_ALIASES.get(crop.get("name"), ()))
        for name in names:
            if name and name.casefold() in text:
                return crop
    return None


def _sources(crops):
    results = []
    seen = set()
    for crop in crops:
        url = crop.get("source")
        if isinstance(url, str) and url.startswith("https://") and url not in seen:
            seen.add(url)
            results.append({"url": url, "title": crop.get("name", "Crop advisory") + " – agricultural reference"})
    return results[:4]


def _water_and_duration(crop, language):
    if language == "kn":
        return (
            f"ನೀರಿನ ಮಟ್ಟ: {crop.get('water_need_kn', 'ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ')}; "
            f"ಸಾಪೇಕ್ಷ ಸೂಚ್ಯಂಕ: {crop.get('water_demand_index_min_pct', '—')}–{crop.get('water_demand_index_max_pct', '—')}%. "
            "ಇದು ಯೋಜನೆಯ ಹೋಲಿಕೆ ಅಂದಾಜು ಮಾತ್ರ; ನಿಜವಾದ ನೀರಾವರಿ ಪ್ರಮಾಣವಲ್ಲ.",
            f"ಬೆಳೆಯುವ ಅವಧಿ: {crop.get('duration_kn', 'ಸ್ಥಳೀಯ ತಳಿಯನ್ನು ಪರಿಶೀಲಿಸಿ')}.",
        )
    return (
        f"Water category: {crop.get('water_need', 'not specified')}; "
        f"relative project index: {crop.get('water_demand_index_min_pct', '—')}–{crop.get('water_demand_index_max_pct', '—')}%. "
        "This is a comparison estimate, not an actual irrigation volume.",
        f"Approximate growing duration: {crop.get('duration_days', 'confirm the local variety')}.",
    )


def local_farming_reply(message, language, farm_details, crop_comparison, history=None, fallback_reason="provider_unavailable"):
    """Answer from the existing rule-based scorer and curated crop profiles; never calls an external AI."""
    language = "kn" if language == "kn" else "en"
    crops = list(crop_comparison or [])
    suitable = [crop for crop in crops if crop.get("eligible")]
    ranked = suitable or crops
    best = ranked[:4]
    if not best:
        if language == "kn":
            return "ಈ ವಿವರಗಳಿಗೆ ಬೆಳೆ ಪ್ರೊಫೈಲ್‌ಗಳು ಲಭ್ಯವಿಲ್ಲ. ಮಣ್ಣು, ಋತು ಮತ್ತು ಮಳೆಯ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.", []
        return "No crop profiles were returned. Please check the submitted soil, season and rainfall details.", []

    details = farm_details or {}
    chosen = best
    target = _crop_for_question(message, crops)
    query = (message or "").casefold()
    water_question = any(word in query for word in ("water", "irrigat", "ನೀರು", "ನೀರಾವರಿ"))
    duration_question = any(word in query for word in ("month", "duration", "harvest", "day", "ಅವಧಿ", "ತಿಂಗಳು", "ಕೊಯ್ಲು"))
    care_question = any(word in query for word in ("maintain", "maintenance", "care", "fertiliz", "weed", "ಪೋಷಣೆ", "ನಿರ್ವಹಣೆ", "ಗೊಬ್ಬರ", "ಕಳೆ"))
    why_question = any(word in query for word in ("why", "suitable", "recommend", "not", "ಏಕೆ", "ಸೂಕ್ತ", "ಶಿಫಾರಸು"))

    lines = []
    if language == "kn":
        lines.append("ಸ್ಥಳೀಯ CropWise ಬೆಳೆ ವಿಶ್ಲೇಷಣೆ (ನಿಯಮಾಧಾರಿತ)")
        lines.append("OpenAI ಸೇವೆಯ ಬಳಕೆ ಮಿತಿ ಲಭ್ಯವಿಲ್ಲದ ಕಾರಣ, ಈ ಉತ್ತರವನ್ನು ವೆಬ್ ಹುಡುಕಾಟವಿಲ್ಲದೆ ವೆಬ್‌ಸೈಟ್‌ನ ಬೆಳೆ ಅಂಕಗಳ ನಿಯಮಗಳಿಂದ ರಚಿಸಲಾಗಿದೆ.")
        lines.append(
            f"ನೀವು ನೀಡಿದ ವಿವರಗಳು: ಮಣ್ಣು – {details.get('soil_type', '—')}; "
            f"ಋತು – {details.get('season', '—')}; ಮಳೆ – {details.get('rainfall_mm', '—')} mm; "
            f"ನೀರಿನ ಲಭ್ಯತೆ – {details.get('water_availability', '—')}."
        )
    else:
        lines.append("CropWise local crop analysis (rule-based)")
        lines.append("OpenAI service quota is unavailable, so this answer uses the website's crop-scoring rules and stored crop profiles. It does not use live AI or web search.")
        lines.append(
            f"Your submitted details: soil – {details.get('soil_type', '—')}; "
            f"season – {details.get('season', '—')}; rainfall – {details.get('rainfall_mm', '—')} mm; "
            f"irrigation water – {details.get('water_availability', '—')}."
        )

    if target:
        chosen = [target]
        name = _name(target, language)
        score = target.get("match_score", 0)
        reasons = target.get("reasons_kn" if language == "kn" else "reasons", [])
        if language == "kn":
            lines.append(f"{name} ಬೆಳೆ ಹೊಂದಾಣಿಕೆ ಅಂಕ: {score}/100.")
            lines.append("ಈ ಅಂಕವು ಯೋಜನೆಯ ಮಣ್ಣಿನ, ಋತುವಿನ, ಮಳೆಯ ಮತ್ತು ನೀರಿನ ನಿಯಮಗಳ ಆಧಾರದ ಮೇಲೆ ಲೆಕ್ಕಿಸಲಾಗಿದೆ; ಇದು ಇಳುವರಿ ಅಥವಾ ಯಶಸ್ಸಿನ ಸಾಧ್ಯತೆ ಅಲ್ಲ.")
            lines.append("ಹೊಂದಾಣಿಕೆಯ ಕಾರಣಗಳು:")
            lines.extend(f"• {reason}" for reason in reasons)
            if not target.get("eligible"):
                lines.append("ಈ ಬೆಳೆಯು ಆಯ್ಕೆ ಮಾಡಿದ ಮಣ್ಣು ಮತ್ತು ಋತುವಿನ ಎರಡಕ್ಕೂ ಪ್ರಾಥಮಿಕ ಪ್ರೊಫೈಲ್ ಹೊಂದಾಣಿಕೆಯನ್ನು ತೋರಿಸಲಿಲ್ಲ; ಆದ್ದರಿಂದ ಇದರ ಅಂಕ ಕಡಿಮೆ.")
            if water_question:
                lines.append(_water_and_duration(target, language)[0])
            if duration_question:
                lines.append(_water_and_duration(target, language)[1])
            if care_question:
                lines.append("ನಿರ್ವಹಣೆ: " + target.get("maintenance_kn", "ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಯಿಂದ ದೃಢೀಕರಿಸಿ."))
            if why_question and target not in best:
                leader = best[0]
                lines.append(f"ಪ್ರಸ್ತುತ ಅಂಕಗಳ ಪ್ರಕಾರ {_name(leader, language)} ({leader.get('match_score', 0)}/100) ಹೆಚ್ಚು ಹೊಂದಾಣಿಕೆ ಹೊಂದಿದೆ.")
        else:
            lines.append(f"{name} match score: {score}/100.")
            lines.append("This score comes from the project's soil, season, rainfall and water rules. It is not a yield forecast or probability of success.")
            lines.append("Reasons from the submitted profile:")
            lines.extend(f"• {reason}" for reason in reasons)
            if not target.get("eligible"):
                lines.append("This crop did not match either the preferred soil profile or preferred season in the current crop table, which lowers its position.")
            if water_question:
                lines.append(_water_and_duration(target, language)[0])
            if duration_question:
                lines.append(_water_and_duration(target, language)[1])
            if care_question:
                lines.append("Maintenance: " + target.get("maintenance", "Confirm crop-care advice with your local agriculture office."))
            if why_question and target not in best:
                leader = best[0]
                lines.append(f"Current higher-ranked option: {_name(leader, language)} ({leader.get('match_score', 0)}/100).")
        source_crops = [target]
    else:
        if language == "kn":
            lines.append("ನಿಮ್ಮ ವಿವರಗಳಿಗೆ ಪ್ರಸ್ತುತ ನಾಲ್ಕು ಉತ್ತಮ ಹೊಂದಾಣಿಕೆಗಳು:")
        else:
            lines.append("The four highest-ranked suitable crops for these details are:")
        for index, crop in enumerate(best, start=1):
            name = _name(crop, language)
            score = crop.get("match_score", 0)
            reasons = crop.get("reasons_kn" if language == "kn" else "reasons", [])
            short_reasons = reasons[:3]
            water_line, duration_line = _water_and_duration(crop, language)
            lines.append(f"{index}. {name} — {score}/100")
            if short_reasons:
                lines.extend(f"   • {reason}" for reason in short_reasons)
            if water_question or not message or "analys" in query or "ವಿಶ್ಲೇಷ" in query:
                lines.append("   " + water_line)
            if duration_question:
                lines.append("   " + duration_line)
            if care_question:
                care = crop.get("maintenance_kn") if language == "kn" else crop.get("maintenance")
                if care:
                    lines.append("   " + (("ನಿರ್ವಹಣೆ: " if language == "kn" else "Maintenance: ") + care))
        source_crops = best

    if language == "kn":
        lines.append("ಗಮನಿಸಿ: ಈ ಶಿಫಾರಸು ಪ್ರಾಥಮಿಕ ಮಾದರಿ ಪರಿಶೀಲನೆ ಮಾತ್ರ. ಬಿತ್ತನೆಗೆ ಮೊದಲು ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ಕೃಷಿ ಇಲಾಖೆಯಲ್ಲಿ ಮಣ್ಣು, ತಳಿ ಮತ್ತು ಬಿತ್ತನೆ ಸಮಯವನ್ನು ದೃಢೀಕರಿಸಿ.")
    else:
        lines.append("Note: This is a preliminary project screening, not a guaranteed farm prescription. Confirm variety, sowing time and field conditions with your local Krishi Vigyan Kendra (KVK) or agriculture department.")
    return "\n".join(lines), _sources(source_crops)
