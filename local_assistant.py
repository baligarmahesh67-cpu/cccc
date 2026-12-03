"""No-cost, deterministic crop guidance fallback for when hosted AI is unavailable.

This module uses the site's existing rule-based crop ranking and curated crop
profiles. It must not claim to be a generative AI model or live web search.
"""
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

_SOIL_KN = {
    "red": "ಕೆಂಪು ಮಣ್ಣು",
    "black": "ಕಪ್ಪು ಮಣ್ಣು",
    "alluvial": "ಮೆಕ್ಕಲು ಮಣ್ಣು",
    "clay": "ಜೇಡಿ ಮಣ್ಣು",
    "sandy": "ಮರಳು ಮಣ್ಣು",
    "loamy": "ಲೋಮಿ ಮಣ್ಣು",
    "laterite": "ಲ್ಯಾಟರೈಟ್ ಮಣ್ಣು",
}
_SEASON_KN = {
    "Kharif": "ಮುಂಗಾರು ಋತು",
    "Rabi": "ಹಿಂಗಾರು ಋತು",
    "Summer": "ಬೇಸಿಗೆ ಋತು",
}
_WATER_KN = {
    "low": "ಕಡಿಮೆ",
    "moderate": "ಮಧ್ಯಮ",
    "high": "ಹೆಚ್ಚು",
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
            results.append({
                "url": url,
                "title": crop.get("name", "Crop advisory") + " – agricultural reference",
            })
    return results[:4]


def _water_and_duration(crop, language):
    minimum = crop.get("water_demand_index_min_pct", "—")
    maximum = crop.get("water_demand_index_max_pct", "—")
    if language == "kn":
        return (
            f"ನೀರಿನ ಅಗತ್ಯ: {crop.get('water_need_kn', 'ಮಾಹಿತಿ ಲಭ್ಯವಿಲ್ಲ')}; "
            f"ಸಾಪೇಕ್ಷ ನೀರಿನ ಸೂಚ್ಯಂಕ: {minimum}–{maximum}%. "
            "ಇದು ಯೋಜನೆಯ ಹೋಲಿಕೆ ಅಂದಾಜು ಮಾತ್ರ; ನಿಜವಾದ ನೀರಾವರಿ ಪ್ರಮಾಣವಲ್ಲ.",
            f"ಅಂದಾಜು ಬೆಳೆಯುವ ಅವಧಿ: {crop.get('duration_kn', 'ಸ್ಥಳೀಯ ತಳಿಯನ್ನು ಪರಿಶೀಲಿಸಿ')}.",
        )
    return (
        f"Water category: {crop.get('water_need', 'not specified')}; "
        f"relative project index: {minimum}–{maximum}%. "
        "This is a comparison estimate, not an actual irrigation volume.",
        f"Approximate growing duration: {crop.get('duration_days', 'confirm the local variety')}.",
    )


def _reasons_for_language(crop, details, language):
    reasons = list(crop.get("reasons_kn" if language == "kn" else "reasons", []))
    if language != "kn":
        return reasons
    values = {
        str(details.get("soil_type", "")): _SOIL_KN.get(str(details.get("soil_type", "")), str(details.get("soil_type", ""))),
        str(details.get("season", "")): _SEASON_KN.get(str(details.get("season", "")), str(details.get("season", ""))),
        str(details.get("water_availability", "")): _WATER_KN.get(str(details.get("water_availability", "")), str(details.get("water_availability", ""))),
    }
    translated = []
    for reason in reasons:
        for original, localized in values.items():
            if original:
                reason = reason.replace(original, localized)
        translated.append(reason)
    return translated


def _farm_summary(details, language):
    soil = str(details.get("soil_type", "—"))
    season = str(details.get("season", "—"))
    water = str(details.get("water_availability", "—"))
    rainfall = details.get("rainfall_mm", "—")
    if language == "kn":
        return (
            f"ನೀವು ನೀಡಿದ ವಿವರಗಳು: ಮಣ್ಣು – {_SOIL_KN.get(soil, soil)}; "
            f"ಋತು – {_SEASON_KN.get(season, season)}; ಮಳೆ – {rainfall} mm; "
            f"ನೀರಿನ ಲಭ್ಯತೆ – {_WATER_KN.get(water, water)}."
        )
    return (
        f"Your submitted details: soil – {soil}; season – {season}; "
        f"rainfall – {rainfall} mm; irrigation water – {water}."
    )


def _four_crop_options(crops):
    """Prefer eligible crops, then fill to four with the next-ranked comparison candidates."""
    all_ranked = sorted(
        crops,
        key=lambda item: (-int(item.get("match_score", 0)), item.get("name", "")),
    )
    preferred = [item for item in all_ranked if item.get("eligible")]
    selected = preferred[:4]
    if len(selected) < 4:
        selected_ids = {item.get("name") for item in selected}
        for item in all_ranked:
            if item.get("name") not in selected_ids:
                selected.append(item)
                selected_ids.add(item.get("name"))
            if len(selected) == 4:
                break
    return selected, len(preferred)


def local_farming_reply(message, language, farm_details, crop_comparison, history=None, fallback_reason="provider_unavailable"):
    """Answer from the existing rule-based scorer and curated crop profiles; never calls an external AI."""
    language = "kn" if language == "kn" else "en"
    crops = list(crop_comparison or [])
    best, preferred_count = _four_crop_options(crops)
    if not best:
        if language == "kn":
            return "ಈ ವಿವರಗಳಿಗೆ ಬೆಳೆ ಪ್ರೊಫೈಲ್‌ಗಳು ಲಭ್ಯವಿಲ್ಲ. ಮಣ್ಣು, ಋತು ಮತ್ತು ಮಳೆಯ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.", []
        return "No crop profiles were returned. Please check the submitted soil, season and rainfall details.", []

    details = farm_details or {}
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
    else:
        lines.append("CropWise local crop analysis (rule-based)")
        lines.append("OpenAI service quota is unavailable, so this answer uses the website's crop-scoring rules and stored crop profiles. It does not use live AI or web search.")
    lines.append(_farm_summary(details, language))
    if details.get("farm_area_ha") not in (None, ""):
        if language == "kn":
            lines.append(f"ಹೊಲದ ವಿಸ್ತೀರ್ಣ: {details.get('farm_area_ha')} ಹೆಕ್ಟೇರ್.")
        else:
            lines.append(f"Farm area: {details.get('farm_area_ha')} hectares.")

    if target:
        name = _name(target, language)
        score = target.get("match_score", 0)
        reasons = _reasons_for_language(target, details, language)
        if language == "kn":
            lines.append(f"{name} ಬೆಳೆ ಹೊಂದಾಣಿಕೆ ಅಂಕ: {score}/100.")
            lines.append("ಈ ಅಂಕವು ಯೋಜನೆಯ ಮಣ್ಣು, ಋತು, ಮಳೆ ಮತ್ತು ನೀರಿನ ನಿಯಮಗಳ ಆಧಾರದ ಮೇಲೆ ಲೆಕ್ಕಿಸಲಾಗಿದೆ; ಇದು ಇಳುವರಿ ಅಥವಾ ಯಶಸ್ಸಿನ ಸಾಧ್ಯತೆ ಅಲ್ಲ.")
            lines.append("ಹೊಂದಾಣಿಕೆಯ ಕಾರಣಗಳು:")
            lines.extend(f"• {reason}" for reason in reasons)
            if not target.get("eligible"):
                lines.append("ಈ ಬೆಳೆಯು ಆಯ್ಕೆ ಮಾಡಿದ ಮಣ್ಣು ಅಥವಾ ಋತುವಿನ ಪ್ರಾಥಮಿಕ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದಿಕೆಯಾಗುವುದಿಲ್ಲ; ಆದ್ದರಿಂದ ಇದು ಕಡಿಮೆ ಹೊಂದಾಣಿಕೆಯ ಆಯ್ಕೆ.")
            water_line, duration_line = _water_and_duration(target, language)
            lines.append(water_line)
            lines.append(duration_line)
            if care_question:
                lines.append("ನಿರ್ವಹಣೆ: " + target.get("maintenance_kn", "ಸ್ಥಳೀಯ ಕೃಷಿ ಅಧಿಕಾರಿಯಿಂದ ದೃಢೀಕರಿಸಿ."))
            if why_question and target not in best:
                lines.append(f"ಪ್ರಸ್ತುತ ನಾಲ್ಕು ಆಯ್ಕೆಗಳಲ್ಲಿ {_name(best[0], language)} ಹೆಚ್ಚು ಅಂಕ ಪಡೆದಿದೆ.")
        else:
            lines.append(f"{name} match score: {score}/100.")
            lines.append("This score comes from the project's soil, season, rainfall and water rules. It is not a yield forecast or probability of success.")
            lines.append("Reasons from the submitted profile:")
            lines.extend(f"• {reason}" for reason in reasons)
            if not target.get("eligible"):
                lines.append("This crop did not match the preferred soil profile or growing season, so it is a lower-fit comparison option.")
            water_line, duration_line = _water_and_duration(target, language)
            lines.append(water_line)
            lines.append(duration_line)
            if care_question:
                lines.append("Maintenance: " + target.get("maintenance", "Confirm crop-care advice with your local agriculture office."))
            if why_question and target not in best:
                lines.append(f"Current highest-ranked option: {_name(best[0], language)} ({best[0].get('match_score', 0)}/100).")
        source_crops = [target]
    else:
        if language == "kn":
            lines.append("ನಿಮ್ಮ ವಿವರಗಳಿಗೆ ಪ್ರಸ್ತುತ ನಾಲ್ಕು ಪ್ರಮುಖ ಬೆಳೆ ಆಯ್ಕೆಗಳು:")
            if preferred_count < 4:
                lines.append(
                    f"ಗಮನಿಸಿ: {preferred_count} ಬೆಳೆಗಳು ಮಾತ್ರ ಮಣ್ಣು ಅಥವಾ ಋತುವಿನ ಪ್ರಾಥಮಿಕ ಪ್ರೊಫೈಲ್‌ಗೆ ಹೊಂದಿವೆ. "
                    "ನಾಲ್ಕನೇ ಬೆಳೆಯನ್ನು ಹೋಲಿಕೆಗಾಗಿ ಮಾತ್ರ ಸೇರಿಸಲಾಗಿದೆ; ಬಿತ್ತನೆಗೆ ಮೊದಲು ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ."
                )
        else:
            lines.append("The four leading crop options for these details are:")
            if preferred_count < 4:
                lines.append(
                    f"Note: Only {preferred_count} crops match the preferred soil or season profile. "
                    "The fourth crop is included as a lower-fit comparison option, not as a strong recommendation."
                )

        for index, crop in enumerate(best, start=1):
            name = _name(crop, language)
            score = crop.get("match_score", 0)
            reasons = _reasons_for_language(crop, details, language)
            lines.append(f"{index}. {name} — {score}/100")
            if not crop.get("eligible"):
                if language == "kn":
                    lines.append("   • ಕಡಿಮೆ ಹೊಂದಾಣಿಕೆ: ಆಯ್ಕೆ ಮಾಡಿದ ಮಣ್ಣು ಮತ್ತು ಋತುವಿನ ಪ್ರಾಥಮಿಕ ಪ್ರೊಫೈಲ್‌ಗಳಿಗೆ ಹೊಂದಿಕೆಯಾಗಿಲ್ಲ.")
                else:
                    lines.append("   • Lower fit: this crop did not match the preferred soil or season profiles.")
            lines.extend(f"   • {reason}" for reason in reasons[:3])
            water_line, duration_line = _water_and_duration(crop, language)
            lines.append("   • " + water_line)
            lines.append("   • " + duration_line)
            if care_question:
                care = crop.get("maintenance_kn") if language == "kn" else crop.get("maintenance")
                if care:
                    lines.append("   • " + (("ನಿರ್ವಹಣೆ: " if language == "kn" else "Maintenance: ") + care))
        source_crops = best

    if language == "kn":
        lines.append("ಗಮನಿಸಿ: ಈ ಶಿಫಾರಸು ಪ್ರಾಥಮಿಕ ಮಾದರಿ ಪರಿಶೀಲನೆ ಮಾತ್ರ. ಬಿತ್ತನೆಗೆ ಮೊದಲು ಸ್ಥಳೀಯ ಕೃಷಿ ವಿಜ್ಞಾನ ಕೇಂದ್ರ (KVK) ಅಥವಾ ಕೃಷಿ ಇಲಾಖೆಯಲ್ಲಿ ಮಣ್ಣು, ತಳಿ ಮತ್ತು ಬಿತ್ತನೆ ಸಮಯವನ್ನು ದೃಢೀಕರಿಸಿ.")
    else:
        lines.append("Note: This is a preliminary project screening, not a guaranteed farm prescription. Confirm variety, sowing time and field conditions with your local Krishi Vigyan Kendra (KVK) or agriculture department.")
    return "\n".join(lines), _sources(source_crops)
