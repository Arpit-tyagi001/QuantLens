// src/services/api.js

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"
).replace(/\/+$/, "");

async function requestJson(path, options = {}, fallbackPrefix = "API error") {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch (err) {
    throw new Error(
      `Cannot reach QuantLens API at ${API_BASE_URL}. Start the backend with: uvicorn app.main:app --reload --port 8000`
    );
  }

  if (!response.ok) {
    let message = `${fallbackPrefix}: ${response.status}`;
    try {
      const errBody = await response.json();
      if (typeof errBody?.detail === "string") {
        message = errBody.detail;
      } else if (Array.isArray(errBody?.detail) && errBody.detail[0]?.msg) {
        message = errBody.detail[0].msg;
      }
    } catch {
      // Ignore JSON parse errors on non-JSON error responses
    }
    throw new Error(message);
  }

  return await response.json();
}

/**
 * Sends a list of tickers to the FastAPI batch prediction endpoint.
 * @param {string[]} tickers - Array of stock ticker strings (e.g., ["AAPL", "MSFT"])
 * @returns {Promise<Array>} - Array of prediction result objects
 */
export async function fetchBatchPredictions(tickers) {
  const data = await requestJson(
    "/predict/batch",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tickers }),
    },
    "API error"
  );
  return Array.isArray(data?.batch_results) ? data.batch_results : [];
}

/**
 * Fetches real-time Gold, Silver, Platinum, Oil, Copper, and USD/INR commodity prices.
 */
export async function fetchLiveCommodities() {
  return await requestJson("/commodities/live", {}, "Commodities API error");
}

/**
 * Converts custom bullion weights (grams, tola, oz) with duty + GST breakdown.
 */
export async function convertBullion(conversionData) {
  return await requestJson(
    "/commodities/convert",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(conversionData),
    },
    "Bullion Conversion API error"
  );
}

/**
 * Fetches pre-configured landmark and active IPO presets.
 */
export async function fetchIPOPresets() {
  return await requestJson("/ipo/presets", {}, "IPO Presets API error");
}

/**
 * Computes expected listing gain and 1Y, 3Y, 5Y price projections.
 */
export async function predictIPOGain(ipoData) {
  return await requestJson(
    "/ipo/predict",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(ipoData),
    },
    "IPO Prediction API error"
  );
}

/**
 * Fetches verified prediction track record and rolling win rate.
 */
export async function fetchPredictionLedger() {
  return await requestJson("/predict/ledger", {}, "Ledger API error");
}

/**
 * Searches for companies and tickers matching a query for autocomplete.
 * @param {string} query
 * @returns {Promise<Array>}
 */
export async function searchSuggestions(query = "") {
  try {
    const encoded = encodeURIComponent((query || "").trim());
    const data = await requestJson(`/predict/search?q=${encoded}&limit=8`);
    return Array.isArray(data?.suggestions) ? data.suggestions : [];
  } catch {
    return [];
  }
}

/**
 * Computes portfolio cross-correlation, annualized volatilities, and risk-parity weights.
 * @param {string[]} tickers
 * @returns {Promise<Object>}
 */
export async function fetchPortfolioRisk(tickers) {
  return await requestJson(
    "/portfolio/risk",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tickers }),
    },
    "Portfolio API error"
  );
}

/**
 * Reconciles pending prediction records against finalized market closes.
 * @returns {Promise<Object>}
 */
export async function reconcilePredictionLedger() {
  return await requestJson(
    "/predict/ledger/reconcile",
    { method: "POST" },
    "Reconcile API error"
  );
}
