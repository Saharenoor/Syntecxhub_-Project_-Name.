import random
import time

#  colors to differ in console
R = "\033[0m"
BOLD = "\033[1m"
GREEN = "\033[92m"
RED = "\033[91m"
YELLOW = "\033[93m"
CYAN = "\033[96m"
BLUE = "\033[94m"
MAGENTA = "\033[95m"
DIM = "\033[2m"
WHITE = "\033[97m"

# data
DISEASES = [
    {
        "id": "influenza",
        "name": "Influenza (Flu)",
        "icon": "[FLU]",
        "symptoms": ["high_fever", "body_aches", "dry_cough", "fatigue", "chills"],
        "symptom_labels": {
            "high_fever": "High fever (above 38°C / 100.4°F)",
            "body_aches": "Severe body aches and muscle pain",
            "dry_cough":  "Dry persistent cough",
            "fatigue":    "Extreme fatigue and weakness",
            "chills":     "Chills and shivering",
        }
    },
    {
        "id": "covid19",
        "name": "COVID-19",
        "icon": "[COV]",
        "symptoms": ["loss_smell", "shortness_breath", "dry_cough", "high_fever", "fatigue"],
        "symptom_labels": {
            "loss_smell":       "Loss of smell or taste",
            "shortness_breath": "Shortness of breath or difficulty breathing",
            "dry_cough":        "Dry persistent cough",
            "high_fever":       "High fever (above 38°C / 100.4°F)",
            "fatigue":          "Extreme fatigue and weakness",
        }
    },
    {
        "id": "dengue",
        "name": "Dengue Fever",
        "icon": "[DEN]",
        "symptoms": ["high_fever", "severe_headache", "skin_rash", "joint_pain", "nausea"],
        "symptom_labels": {
            "high_fever":      "Sudden high fever (above 39°C)",
            "severe_headache": "Severe headache behind the eyes",
            "skin_rash":       "Skin rash and red patches on body",
            "joint_pain":      "Severe joint and bone pain",
            "nausea":          "Nausea and vomiting",
        }
    },
    {
        "id": "typhoid",
        "name": "Typhoid Fever",
        "icon": "[TYP]",
        "symptoms": ["prolonged_fever", "stomach_pain", "weakness", "headache", "rose_spots"],
        "symptom_labels": {
            "prolonged_fever": "Prolonged sustained fever lasting weeks",
            "stomach_pain":    "Abdominal pain and discomfort",
            "weakness":        "Weakness and complete loss of appetite",
            "headache":        "Persistent dull headache",
            "rose_spots":      "Rose-colored spots on the abdomen",
        }
    },
    {
        "id": "malaria",
        "name": "Malaria",
        "icon": "[MAL]",
        "symptoms": ["cyclic_fever", "chills", "headache", "nausea", "anemia_fatigue"],
        "symptom_labels": {
            "cyclic_fever":  "Cyclic fever with heavy sweating episodes",
            "chills":        "Intense chills and shivering",
            "headache":      "Persistent headache",
            "nausea":        "Nausea and vomiting",
            "anemia_fatigue": "Fatigue with pale skin (anemia)",
        }
    },
    {
        "id": "pneumonia",
        "name": "Pneumonia",
        "icon": "[PNE]",
        "symptoms": ["chest_pain", "productive_cough", "shortness_breath", "high_fever", "fatigue"],
        "symptom_labels": {
            "chest_pain":       "Chest pain when breathing or coughing",
            "productive_cough": "Productive cough with phlegm/mucus",
            "shortness_breath": "Shortness of breath",
            "high_fever":       "High fever with sweating",
            "fatigue":          "Fatigue and muscle aches",
        }
    },
]

# chain rule
RULES = [
    {
        "if":    ["high_fever", "chills"],
        "infer": "fever_pattern",
        "label": "IF high_fever AND chills → INFER fever_pattern (Fever Syndrome)"
    },
    {
        "if":    ["nausea", "stomach_pain"],
        "infer": "gi_distress",
        "label": "IF nausea AND stomach_pain → INFER gi_distress (GI Distress)"
    },
    {
        "if":    ["shortness_breath", "chest_pain"],
        "infer": "respiratory_distress",
        "label": "IF shortness_breath AND chest_pain → INFER respiratory_distress"
    },
    {
        "if":    ["fever_pattern", "joint_pain"],
        "infer": "viral_fever",
        "label": "IF fever_pattern AND joint_pain → INFER viral_fever (Viral Fever)"
    },
    {
        "if":    ["fever_pattern", "loss_smell"],
        "infer": "covid_pattern",
        "label": "IF fever_pattern AND loss_smell → INFER covid_pattern (COVID Pattern)"
    },
    {
        "if":    ["cyclic_fever", "anemia_fatigue"],
        "infer": "parasitic_infection",
        "label": "IF cyclic_fever AND anemia_fatigue → INFER parasitic_infection"
    },
    {
        "if":    ["prolonged_fever", "gi_distress"],
        "infer": "enteric_fever",
        "label": "IF prolonged_fever AND gi_distress → INFER enteric_fever (Enteric Fever)"
    },
]

THRESHOLD = 3   # must match atleast 3


def bar(score, total=5, width=20):
    filled = int((score / total) * width)
    return GREEN + "█" * filled + DIM + "░" * (width - filled) + R


def separator(char="─", width=60):
    return DIM + char * width + R


def header():
    print("\n" + "═" * 60)
    print(BOLD + CYAN + "        MEDICAL EXPERT SYSTEM — RULE ENGINE" + R)
    print(BOLD + DIM + "        Forward Chaining Inference Engine v1.0" + R)
    print("═" * 60)


def section(title):
    print("\n" + separator())
    print(BOLD + YELLOW + f"  {title}" + R)
    print(separator())


def forward_chain(confirmed_facts):
    """
    Applies rules repeatedly until no new facts can be inferred.
    Returns (expanded_facts_set, inference_log)
    """
    kb = set(confirmed_facts)
    log = []
    changed = True

    while changed:
        changed = False
        for rule in RULES:
            if rule["infer"] not in kb:
                if all(condition in kb for condition in rule["if"]):
                    kb.add(rule["infer"])
                    log.append({
                        "rule":    rule["label"],
                        "inferred": rule["infer"],
                        "from":    rule["if"]
                    })
                    changed = True

    return kb, log


def diagnose(facts):
    results = []
    for disease in DISEASES:
        matched = [s for s in disease["symptoms"] if s in facts]
        results.append({
            "name":    disease["name"],
            "icon":    disease["icon"],
            "id":      disease["id"],
            "matched": matched,
            "score":   len(matched),
            "total":   5,
        })
    results.sort(key=lambda x: x["score"], reverse=True)
    return results

# random questions


def build_questions():
    all_symptoms = {}
    for disease in DISEASES:
        for sid in disease["symptoms"]:
            if sid not in all_symptoms:
                all_symptoms[sid] = disease["symptom_labels"][sid]

    # Pick 5: ensure variety across diseases
    selected = {}
    for disease in DISEASES[:5]:
        for sid in disease["symptoms"]:
            if sid not in selected:
                selected[sid] = all_symptoms[sid]
                break

    # Fill to 5 from remaining if needed
    for sid, label in all_symptoms.items():
        if len(selected) >= 5:
            break
        if sid not in selected:
            selected[sid] = label

    items = list(selected.items())
    random.shuffle(items)
    return items[:5]


def main():
    header()

    print(f"\n  {WHITE}This system asks you {BOLD}5 symptom questions{R}{WHITE}.")
    print(
        f"  If you match {BOLD}{GREEN}3 or more{R}{WHITE} symptoms of a disease,")
    print(f"  a diagnosis will be inferred via forward chaining.{R}")

    print(f"\n  {DIM}Diseases in knowledge base:{R}")
    for d in DISEASES:
        print(f"    {CYAN}{d['icon']}{R}  {d['name']}")

    input(f"\n  {YELLOW}Press ENTER to begin assessment...{R}")

    # ── Ask 5 questions ──────────────────────────
    section("SYMPTOM ASSESSMENT  (Answer Y / N)")
    questions = build_questions()
    confirmed = []
    denied = []

    for i, (symptom_id, label) in enumerate(questions, 1):
        print(f"\n  {BOLD}Question {i}/5{R}")
        print(f"  {WHITE}Are you experiencing:{R}")
        print(f"\n    {YELLOW}▶  {label}{R}\n")

        while True:
            ans = input(f"  {CYAN}Your answer (Y/N): {R}").strip().lower()
            if ans in ("y", "yes", "n", "no"):
                break
            print(f"  {RED}Please enter Y or N.{R}")

        if ans in ("y", "yes"):
            confirmed.append(symptom_id)
            print(f"  {GREEN}✓ Recorded: {symptom_id}{R}")
        else:
            denied.append(symptom_id)
            print(f"  {DIM}✗ Not present{R}")

    section("FORWARD CHAINING INFERENCE LOG")

    all_facts, infer_log = forward_chain(confirmed)

    if infer_log:
        print(f"\n  {BOLD}Chained inferences fired:{R}\n")
        for step, entry in enumerate(infer_log, 1):
            print(f"  {YELLOW}Step {step}:{R}")
            print(f"    {CYAN}{entry['rule']}{R}")
            print(
                f"    {DIM}→ New fact added to KB: {BOLD}{entry['inferred']}{R}")
            print()
    else:
        print(f"\n  {DIM}No multi-step chaining rules were triggered.{R}")

    print(f"\n  {BOLD}Final Knowledge Base facts:{R}")
    for fact in sorted(all_facts):
        marker = GREEN + "✓" if fact in confirmed else YELLOW + "⚡ (inferred)"
        print(f"    {marker}  {fact}{R}")

    section("DIAGNOSIS RESULTS")
    results = diagnose(all_facts)

    print(f"\n  {'Disease':<22} {'Score':<8} {'Match Bar':<24} {'Status'}")
    print("  " + "─" * 56)

    for r in results:
        status = ""
        if r["score"] >= THRESHOLD and r == results[0]:
            status = RED + BOLD + "⚠  LIKELY DIAGNOSIS" + R
        elif r["score"] >= THRESHOLD:
            status = YELLOW + "POSSIBLE" + R
        else:
            status = DIM + "unlikely" + R

        score_col = f"{GREEN if r['score'] >= THRESHOLD else DIM}{r['score']}/5{R}"
        print(f"  {r['name']:<22} {score_col:<16} {bar(r['score'])}  {status}")

        if r["matched"]:
            for m in r["matched"]:
                # Find label for matched symptom
                for d in DISEASES:
                    if d["id"] == r["id"] and m in d["symptom_labels"]:
                        print(
                            f"    {DIM}  matched: {m} — {d['symptom_labels'][m]}{R}")
                        break

    section("CONCLUSION")
    top = results[0]

    if top["score"] >= THRESHOLD:
        print(
            f"\n  {BOLD}{WHITE}Based on {GREEN}{top['score']}/5{WHITE} matched symptoms,")
        print(f"  the inference engine concludes:{R}\n")
        print(
            f"  {RED}{BOLD}  ➤  You may have: {top['name']}  {top['icon']}{R}\n")
        print(f"  {DIM}Matched symptoms:{R}")
        for m in top["matched"]:
            for d in DISEASES:
                if d["id"] == top["id"] and m in d["symptom_labels"]:
                    print(f"    {GREEN}✓{R}  {d['symptom_labels'][m]}")
                    break

        secondary = [r for r in results[1:] if r["score"] >= THRESHOLD]
        if secondary:
            print(f"\n  {YELLOW}Secondary possibilities:{R}")
            for r in secondary:
                print(
                    f"    {YELLOW}•{R}  {r['name']}  ({r['score']}/5 symptoms matched)")
    else:
        print(f"\n  {GREEN}{BOLD}  ✓  No strong diagnosis found.{R}")
        print(f"  {DIM}Your symptoms (max {top['score']}/5) did not reach")
        print(f"  the threshold of {THRESHOLD}/5 for any disease.{R}")
        print(f"\n  This could mean:")
        print(f"    • Your condition is not in the knowledge base")
        print(f"    • You are experiencing early-stage symptoms")
        print(f"    • The symptoms are unrelated to these diseases")

    print(f"\n  {DIM}  This is an educational tool only.")
    print(f"     Always consult a qualified medical professional.{R}")
    print("\n" + "═" * 60 + "\n")
    # warning this is not real diagnosis


if __name__ == "__main__":
    main()
