# Reel transcript: "Build a Heart Disease Prediction System"

- URL: https://www.instagram.com/reel/Dd2cyhxM0vb/
- Author: @darshcoded (display name "darsh")
- Posted: 2026-09-29 (UTC date from the post metadata)
- Length: about 40 seconds. Engagement when fetched: about 28,968 likes, 6,349 comments
- Caption: "Build a Heart Disease Prediction System. comment "project" for the resources. #datascience #machinelearning #healthcare"
- Video: not stored in this repo. Transcript only.
- Method: yt-dlp download, then faster-whisper (small model, CPU). Three likely mishearings are fixed below and marked in brackets.

## Transcript (timestamps in seconds)

[0.0] Let's build a heart disease prediction system, the only project on my resume when I got hired at an AI startup.
[5.1] Use the UCI Heart Disease dataset, which is free on Kaggle.
[8.2] It has patient data like age, cholesterol, blood pressure, and chest pain type, and whether those people have heart disease.
[14.4] Check for missing values, encode the categorical columns, and scale your numeric features.
[19.0] Start with logistic regression as your baseline, then try random [forest] and [XGBoost].
[23.2] Don't forget to compare all three.
[24.6] Don't stop at accuracy.
[25.7] Missing a sick patient is way worse than a false alarm.
[28.2] So look at recall, precision, and the confusion matrix.
[31.2] And lastly, wrap it in a simple [Streamlit] app where someone enters patient information and gets a prediction.
[35.9] If you want the exact dataset, code, and resources, comment "project" and I'll send it to you.

(Raw whisper output said "random force", "XG boost" and "steam lab". Those are the fixes.)

## Key claims, in five bullets

1. A heart disease predictor is a strong first portfolio project. The author says it was the only project on his resume when he got hired at an AI startup (a personal anecdote, not verifiable).
2. The data is the UCI Heart Disease dataset on Kaggle: clinical fields (age, cholesterol, blood pressure, chest pain type) with a heart disease yes/no label.
3. The recipe: handle missing values, encode categoricals, scale numerics, then compare logistic regression (baseline), random forest and XGBoost.
4. Accuracy is not enough. Missing a sick patient costs more than a false alarm, so judge on recall, precision and the confusion matrix.
5. Ship it as a simple Streamlit app where a user types in values and gets a prediction. The post is a lead magnet: comment "project" to get the resources.

## What it means for Vitals

This is the generic "tabular clinical data, train a classifier" project. Many hackathon teams will build exactly this. Vitals is different: it uses continuous wearable signals from the person in the room, ranks levers from published effect sizes, and runs a 48-hour self-experiment. The reel's one useful idea for us is the recall-over-accuracy framing, which fits how we describe the alert thresholds (we would rather over-alert than miss a strain night). See heart-landscape.md.
