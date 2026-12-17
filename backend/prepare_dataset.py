
from datasets import load_dataset
from pathlib import Path
import pandas as pd
import html
import re

DATASET_NAME = "sidzzz07/scamshield-dataset"
OUTPUT_DIR = Path("data/processed")

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

print("Loading ScamShield dataset...")
dataset = load_dataset(DATASET_NAME)

for split_name in ["train", "validation", "test"]:

    print(f"\nPreparing {split_name} split...")

    df = dataset[split_name].to_pandas()

    original_count = len(df)

    df = df[
        [
            "id",
            "text",
            "is_scam",
            "head2_scam_intent",
            "language",
            "source_dataset",
            "split_group"
        ]
    ].copy()

    df["text"] = df["text"].astype(str).apply(html.unescape)

    df["text"] = df["text"].apply(
        lambda value: re.sub(r"\s+", " ", value).strip()
    )

    empty_count = (df["text"] == "").sum()
    df = df[df["text"] != ""]

    duplicate_count = df.duplicated(subset=["text"]).sum()
    df = df.drop_duplicates(subset=["text"])

    df["is_scam"] = df["is_scam"].astype(int)

    df = df.rename(
        columns={"head2_scam_intent": "category"}
    )

    output_file = OUTPUT_DIR / f"{split_name}.csv"

    df.to_csv(output_file, index=False, encoding="utf-8")

    print("Saved:", output_file)
    print("Original records:", original_count)
    print("Empty records removed:", empty_count)
    print("Duplicates removed:", duplicate_count)
    print("Final records:", len(df))
    print("Class distribution:", df["is_scam"].value_counts().to_dict())
    print("Language distribution:", df["language"].value_counts().to_dict())

print("\nDataset preparation completed.")
