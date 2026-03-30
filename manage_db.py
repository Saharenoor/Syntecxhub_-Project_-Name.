from utils import load_embeddings, save_embeddings, EMBEDDINGS_FILE
import sys
import os
import json

# Make sure project root is importable
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def cmd_list():
    db = load_embeddings()
    if not db:
        print("[INFO] Database is empty.")
        return
    print(f"\nFace Database  ──  {EMBEDDINGS_FILE}")
    print(f"{'Name':<28} {'Embeddings':>10}")
    print("─" * 42)
    for name in sorted(db):
        print(f"  {name:<26} {len(db[name]):>10}")
    print("─" * 42)
    total_emb = sum(len(v) for v in db.values())
    print(f"  {'TOTAL':<26} {total_emb:>10}  ({len(db)} people)\n")


def cmd_show(name):
    db = load_embeddings()
    if name not in db:
        print(f"[ERROR] '{name}' not found.")
        return
    print(f"\nEmbeddings for '{name}'  ({len(db[name])} total):")
    for i, emb in enumerate(db[name]):
        arr = emb[:6]
        preview = ", ".join(f"{v:.4f}" for v in arr)
        print(f"  [{i+1}]  [{preview}, … ]  (dim={len(emb)})")
    print()


def cmd_delete(name):
    db = load_embeddings()
    if name not in db:
        print(f"[ERROR] '{name}' not found.")
        return
    confirm = input(
        f"Delete '{name}' ({len(db[name])} embeddings)? [y/n]: ").strip().lower()
    if confirm == "y":
        del db[name]
        save_embeddings(db)
        print(f"[OK] '{name}' deleted.")
    else:
        print("Cancelled.")


def cmd_rename(old, new):
    db = load_embeddings()
    if old not in db:
        print(f"[ERROR] '{old}' not found.")
        return
    if new in db:
        merge = input(
            f"'{new}' already exists. Merge embeddings? [y/n]: ").strip().lower()
        if merge == "y":
            db[new].extend(db[old])
        else:
            print("Cancelled.")
            return
    else:
        db[new] = db[old]
    del db[old]
    save_embeddings(db)
    print(f"[OK] Renamed '{old}' → '{new}'.")


def cmd_export():
    db = load_embeddings()
    export_path = EMBEDDINGS_FILE.replace(".txt", "_export.json")
    # Convert to JSON-serializable structure with truncated embeddings for readability
    export = {}
    for name, embs in db.items():
        export[name] = {
            "count": len(embs),
            "embedding_dim": len(embs[0]) if embs else 0,
            "embeddings": embs,
        }
    with open(export_path, "w") as f:
        json.dump(export, f, indent=2)
    print(f"[OK] Exported to: {export_path}")


def cmd_stats():
    db = load_embeddings()
    if not db:
        print("[INFO] Database is empty.")
        return
    total_people = len(db)
    total_embs = sum(len(v) for v in db.values())
    dims = [len(v[0]) for v in db.values() if v]
    file_size = os.path.getsize(
        EMBEDDINGS_FILE) if os.path.exists(EMBEDDINGS_FILE) else 0

    print(f"\n── Database Statistics ──────────────────────")
    print(f"  File       : {EMBEDDINGS_FILE}")
    print(f"  File size  : {file_size:,} bytes")
    print(f"  People     : {total_people}")
    print(
        f"  Embeddings : {total_embs}  (avg {total_embs/total_people:.1f}/person)")
    if dims:
        print(f"  Emb dim    : {dims[0]}  (128 = face_recognition)")
    print()


# ── CLI ──────────────────────────────────────────────────────────────────────

USAGE = """
Usage:
  python manage_db.py list
  python manage_db.py show   <name>
  python manage_db.py delete <name>
  python manage_db.py rename <old_name> <new_name>
  python manage_db.py export
  python manage_db.py stats
"""

if __name__ == "__main__":
    args = sys.argv[1:]
    if not args:
        print(USAGE)
        cmd_list()
        sys.exit(0)

    cmd = args[0].lower()

    if cmd == "list":
        cmd_list()
    elif cmd == "show" and len(args) >= 2:
        cmd_show(args[1])
    elif cmd == "delete" and len(args) >= 2:
        cmd_delete(args[1])
    elif cmd == "rename" and len(args) >= 3:
        cmd_rename(args[1], args[2])
    elif cmd == "export":
        cmd_export()
    elif cmd == "stats":
        cmd_stats()
    else:
        print(USAGE)
