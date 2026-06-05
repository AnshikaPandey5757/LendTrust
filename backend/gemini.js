import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

let aiClient = null;
if (process.env.GEMINI_API_KEY) {
  try {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    console.log("Gemini API Client initialized successfully.");
  } catch (err) {
    console.error("Failed to initialize Gemini API Client:", err.message);
  }
} else {
  console.log("No GEMINI_API_KEY found in environment. Running AI in simulation mode.");
}

/**
 * Analyzes an item's condition using Gemini API or simulation fallback
 * @param {string} itemName Name/Title of the item
 * @param {string} stage "pre-lending" | "post-return"
 * @param {string} imageBase64 Optional base64 photo data
 * @param {boolean} simulateDamage Whether to force damage detection for demo flow
 */
export async function analyzeItemCondition(itemName, stage, imageBase64 = null, simulateDamage = false) {
  // Simulate network latency for realistic feel
  await new Promise(resolve => setTimeout(resolve, 2000));

  if (aiClient) {
    try {
      const systemPrompt = `
        You are an expert AI condition inspector for a hyperlocal P2P lending platform.
        You generate structured "Digital Condition Reports" for products.
        Analyze the following item: "${itemName}" at stage "${stage}".
        
        ${simulateDamage ? "CRITICAL: You MUST detect a new damage (e.g. scratch, crack, dent, lens crack) that was NOT present earlier. Set overallScore between 4 and 6, flag the item, and add the defect." : "The item is in great condition. Set overallScore to 9 or 10, no major defects."}
        
        Return ONLY a JSON object in this format:
        {
          "overallScore": 10, // 1 to 10 scale
          "defects": [
            { "type": "scratch" | "crack" | "dent" | "none", "location": "string", "severity": "low" | "medium" | "high", "description": "string" }
          ],
          "serialNumber": "string",
          "summary": "string"
        }
      `;

      let contents = systemPrompt;
      if (imageBase64) {
        // If image is sent, pass as inlineData
        contents = [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: imageBase64.replace(/^data:image\/\w+;base64,/, "")
            }
          },
          systemPrompt
        ];
      }

      const response = await aiClient.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: contents,
        config: {
          responseMimeType: 'application/json'
        }
      });

      const parsed = JSON.parse(response.text.trim());
      console.log(`Gemini response for ${itemName} (${stage}):`, parsed);
      return parsed;
    } catch (err) {
      console.error("Gemini API call failed, falling back to simulator:", err.message);
    }
  }

  // Simulation fallback
  return simulateLocalAnalysis(itemName, stage, simulateDamage);
}

function simulateLocalAnalysis(itemName, stage, simulateDamage) {
  const score = simulateDamage ? Math.floor(Math.random() * 2) + 5 : Math.floor(Math.random() * 2) + 9;
  const defects = [];
  let serialNumber = "SN-" + Math.floor(100000 + Math.random() * 900000);
  
  if (itemName.toLowerCase().includes('camera')) {
    serialNumber = "SONY-A73-9843105";
    if (simulateDamage) {
      defects.push({
        type: "crack",
        location: "lens front glass element",
        severity: "high",
        description: "New diagonal fracture detected across the outer lens face. Scatters light, replacement needed."
      });
    } else {
      defects.push({
        type: "scratch",
        location: "tripod mount plate thread",
        severity: "low",
        description: "Standard circular rub marks near 1/4-inch screw thread."
      });
    }
  } else if (itemName.toLowerCase().includes('projector')) {
    serialNumber = "EPSON-HC-302914";
    if (simulateDamage) {
      defects.push({
        type: "scratch",
        location: "focus casing & focus lens ring",
        severity: "medium",
        description: "Gouged scratch along outer adjustment focus sleeve. Gear mechanism feels tight."
      });
    } else {
      defects.push({
        type: "scratch",
        location: "top white casing plastic",
        severity: "low",
        description: "Light 2-inch hairline smudge. Purely cosmetic."
      });
    }
  } else if (itemName.toLowerCase().includes('headset') || itemName.toLowerCase().includes('vr')) {
    serialNumber = "OCULUS-Q2-881204";
    if (simulateDamage) {
      defects.push({
        type: "crack",
        location: "right camera tracking sensor lens",
        severity: "high",
        description: "Impact fracture on corner camera cover. Impairs controller positioning accuracy."
      });
    } else {
      defects.push({
        type: "dent",
        location: "left controller tracking ring",
        severity: "low",
        description: "Tiny micro-dent on outer ring border."
      });
    }
  } else {
    // Generic fallback
    if (simulateDamage) {
      defects.push({
        type: "scratch",
        location: "main casing screen border",
        severity: "medium",
        description: "Deep scratch detected along the edge, likely from drop or key abrasion."
      });
    }
  }

  return {
    overallScore: score,
    defects: defects.length > 0 ? defects : [],
    serialNumber: serialNumber,
    summary: simulateDamage 
      ? `Discrepancy flagged: New defects detected during post-rental inspection.` 
      : `Inspection complete: Item matches listing specs perfectly with negligible wear.`
  };
}

/**
 * AI Listing Price Advisor: Recommends rental pricing, deposit, and replacement value.
 */
export async function recommendPricing(title, description, category) {
  // Simulate latency
  await new Promise(resolve => setTimeout(resolve, 1500));

  if (aiClient) {
    try {
      const prompt = `
        You are a pricing appraiser for a peer-to-peer hyperlocal rental platform.
        Recommend lending prices for this item:
        Title: "${title}"
        Description: "${description}"
        Category: "${category}"

        Recommend:
        1. rentalFee (fair daily fee in USD, e.g. 5 to 50)
        2. deposit (security deposit in USD, e.g. 20 to 200, matching item value and trust risk)
        3. replacementValue (estimated market replacement value in USD)
        4. rationale (a short 1-sentence explanation)

        Return ONLY a JSON object in this format:
        {
          "rentalFee": number,
          "deposit": number,
          "replacementValue": number,
          "rationale": "string"
        }
      `;

      const response = await aiClient.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      return JSON.parse(response.text.trim());
    } catch (err) {
      console.error("Gemini pricing advice failed, falling back:", err.message);
    }
  }

  // Simulation fallback
  let val = 200; // Baseline replacement value
  const t = (title + ' ' + description).toLowerCase();

  if (t.includes('camera') || t.includes('dslr') || t.includes('lens')) {
    val = 1000;
  } else if (t.includes('projector')) {
    val = 600;
  } else if (t.includes('quest') || t.includes('vr') || t.includes('headset')) {
    val = 350;
  } else if (t.includes('keyboard') || t.includes('keychron')) {
    val = 90;
  } else if (t.includes('tent') || t.includes('camping')) {
    val = 120;
  } else if (t.includes('drill') || t.includes('tool')) {
    val = 150;
  }

  // Daily rate ~2% of value, deposit ~15% of value
  const fee = Math.max(3, Math.round(val * 0.02));
  const dep = Math.max(15, Math.round(val * 0.15));

  return {
    rentalFee: fee,
    deposit: dep,
    replacementValue: val,
    rationale: `AI Valuation: Suggested daily fee of $${fee} (2% of $${val} value) and deposit of $${dep} (15% of value) for this ${category} listing.`
  };
}

/**
 * AI Dispute Arbitrator: Automatically determines escrow payout and refund amounts based on report discrepancies.
 */
export async function arbitrateDispute(preReport, postReport, deposit) {
  // Simulate latency
  await new Promise(resolve => setTimeout(resolve, 2000));

  if (aiClient) {
    try {
      const prompt = `
        You are an expert neutral dispute arbitrator for LendTrust.
        Compare these condition reports:
        Pre-Lending: ${JSON.stringify(preReport)}
        Post-Return: ${JSON.stringify(postReport)}
        Locked Escrow Deposit Pool: $${deposit}

        Identify if new damages occurred. Decide the financial split:
        1. payoutAmountToLender (amount in USD to deduct from deposit for repairs)
        2. refundAmountToBorrower (amount in USD to refund to borrower)
        3. verdictRationale (1-2 sentence detailed reasoning of the verdict)

        CRITICAL: payoutAmountToLender + refundAmountToBorrower MUST equal ${deposit} exactly!

        Return ONLY a JSON object in this format:
        {
          "payoutAmountToLender": number,
          "refundAmountToBorrower": number,
          "verdictRationale": "string"
        }
      `;

      const response = await aiClient.models.generateContent({
        model: 'gemini-1.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      return JSON.parse(response.text.trim());
    } catch (err) {
      console.error("Gemini dispute arbitration failed, falling back:", err.message);
    }
  }

  // Simulation fallback
  const preScore = preReport.overallScore || 10;
  const postScore = postReport.overallScore || 10;
  const scoreDrop = Math.max(0, preScore - postScore);

  let payout = 0;
  let rationale = "AI Arbitration: No new defects detected. Conditions match baseline reports. Full refund to borrower.";

  if (scoreDrop >= 4) {
    // Serious damage (e.g. camera lens crack)
    payout = Math.round(deposit * 0.6); // 60% deduction
    const newDefects = postReport.defects?.map(d => `${d.type} on ${d.location}`).join(', ') || 'damage';
    rationale = `AI Arbitration: Severe condition degradation detected (Score dropped from ${preScore} to ${postScore}). Found new ${newDefects}. Payout of $${payout} allocated to lender for repair costs; $${deposit - payout} refunded to borrower.`;
  } else if (scoreDrop > 1) {
    // Minor damage
    payout = Math.round(deposit * 0.25); // 25% deduction
    rationale = `AI Arbitration: Minor wear/defects flagged upon return (Score dropped by ${scoreDrop} points). Deducting $${payout} for cosmetic depreciation; $${deposit - payout} refunded to borrower.`;
  }

  return {
    payoutAmountToLender: payout,
    refundAmountToBorrower: deposit - payout,
    verdictRationale: rationale
  };
}

