# Loan Calculator

Work out the monthly payment, total interest and payoff date for a loan — all in your browser, nothing uploaded.

## What it does

- Enter a loan amount (₫), annual interest rate (%) and term (months) — results update live
- Monthly payment using the standard amortisation formula (P × r ÷ (1 − (1 + r)^−n)), or P ÷ n at 0% interest
- Total repaid and total interest, with a principal-vs-interest bar
- Payoff date (starting this month) and the term in years
- Quick amount / rate / term chips, 5 one-tap example loans, recent calculations (last 5, localStorage only, tap to reload), copy-result button
- English UI with a Vietnamese subtitle line

## Notes

- This is an estimate, not financial advice — bank rates, fees and early-repayment rules vary.
- All calculations run locally in the browser. No account, no API key, no build step.
