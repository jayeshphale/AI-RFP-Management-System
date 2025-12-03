import { OpenAI } from 'openai';

export const createOpenAIClient = () => {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
};

const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

const generateMockRFP = (naturalLanguageInput) => {
  // Very small heuristic parser for fallback during OpenAI outages/quota issues
  const title = naturalLanguageInput.split('.')[0].slice(0, 120);
  const budgetMatch = naturalLanguageInput.match(/\$?([0-9,]+)\b/);
  const budget = budgetMatch ? parseInt(budgetMatch[1].replace(/,/g, ''), 10) : null;

  // Try to capture simple items (quantity + description)
  const itemMatches = [...naturalLanguageInput.matchAll(/(\d+)\s+(laptops?|monitors?|units?|pcs?|pieces?)/gi)];
  const items = itemMatches.map((m) => ({ description: m[2] || 'Item', quantity: parseInt(m[1], 10), specifications: '' }));

  return {
    title: title || 'Procurement Request',
    description: naturalLanguageInput,
    budget: budget || 0,
    items: items.length ? items : [],
    deliveryTimeline: 'TBD',
    paymentTerms: 'TBD',
    warrantyRequirements: 'TBD',
    additionalRequirements: '',
  };
};

export const parseNaturalLanguageToRFP = async (naturalLanguageInput) => {
  const client = createOpenAIClient();

  const prompt = `You are an expert procurement specialist. Convert the following natural language procurement request into a structured RFP format.

Natural Language Input:
"${naturalLanguageInput}"

Please extract and structure the following information:
1. Title (brief description of what's being procured)
2. Description (detailed description)
3. Budget (numeric value only)
4. Items (array with description, quantity, specifications)
5. Delivery Timeline
6. Payment Terms
7. Warranty Requirements
8. Additional Requirements

Return the response as a valid JSON object with these fields:
{
  "title": "",
  "description": "",
  "budget": 0,
  "items": [],
  "deliveryTimeline": "",
  "paymentTerms": "",
  "warrantyRequirements": "",
  "additionalRequirements": ""
}`;

  try {
    // retry with exponential backoff on 429
    let attempts = 0;
    let lastError = null;
    while (attempts < 3) {
      try {
        const response = await client.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
        });

        const content = response.choices[0].message.content;
        // Extract JSON from the response
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('Could not extract JSON from response');
        }

        const parsedRFP = JSON.parse(jsonMatch[0]);
        return parsedRFP;
      } catch (err) {
        lastError = err;
        const status = err?.response?.status || err?.status || null;
        console.error(`OpenAI parseNaturalLanguageToRFP attempt ${attempts + 1} failed`, status, err?.response?.data || err?.message || err);
        if (status === 429) {
          // rate limited — wait and retry
          await sleep(500 * Math.pow(2, attempts));
          attempts += 1;
          continue;
        }
        // non-retryable, break
        break;
      }
    }

    // If we reach here, OpenAI calls failed; return a mock RFP to keep dev flow moving
    console.warn('Falling back to mock RFP due to OpenAI errors:', lastError?.message || lastError);
    return generateMockRFP(naturalLanguageInput);
  } catch (error) {
    console.error('Unhandled error parsing natural language:', error);
    // as last resort, return mock so UI can continue (avoid crashing)
    return generateMockRFP(naturalLanguageInput);
  }
};

export const parseProposalContent = async (vendorName, emailContent, attachmentContent = '') => {
  const client = createOpenAIClient();

  const fullContent = attachmentContent ? `${emailContent}\n\n---ATTACHMENT---\n${attachmentContent}` : emailContent;

  const prompt = `You are an expert procurement specialist analyzing vendor proposals. Extract key information from this vendor response.

Vendor: ${vendorName}
Proposal Content:
"${fullContent}"

Extract and structure the following information into a JSON object:
{
  "price": <numeric value or null>,
  "currency": "<currency code>",
  "paymentTerms": "<terms>",
  "deliveryTimeline": "<timeline>",
  "warranty": "<warranty terms>",
  "technicalSpecs": "<key technical specifications>",
  "notes": "<any other important notes>",
  "completeness": <0-100 score for how complete the response is>
}

Return ONLY valid JSON, no additional text.`;

  try {
    let attempts = 0;
    let lastError = null;
    while (attempts < 3) {
      try {
        const response = await client.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.5,
        });

        const content = response.choices[0].message.content;
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
          throw new Error('Could not extract JSON from response');
        }

        const parsedData = JSON.parse(jsonMatch[0]);
        return parsedData;
      } catch (err) {
        lastError = err;
        const status = err?.response?.status || err?.status || null;
        console.error(`OpenAI parseProposalContent attempt ${attempts + 1} failed`, status, err?.response?.data || err?.message || err);
        if (status === 429) {
          await sleep(400 * Math.pow(2, attempts));
          attempts += 1;
          continue;
        }
        break;
      }
    }

    console.warn('Falling back to mock proposal parsing due to OpenAI errors:', lastError?.message || lastError);
    return {
      price: null,
      currency: 'USD',
      paymentTerms: 'TBD',
      deliveryTimeline: 'TBD',
      warranty: 'TBD',
      technicalSpecs: '',
      notes: emailContent.slice(0, 400),
      completeness: 50,
    };
  } catch (error) {
    console.error('Unhandled error parsing proposal:', error);
    return {
      price: null,
      currency: 'USD',
      paymentTerms: 'TBD',
      deliveryTimeline: 'TBD',
      warranty: 'TBD',
      technicalSpecs: '',
      notes: emailContent.slice(0, 400),
      completeness: 50,
    };
  }
};

export const evaluateAndCompareProposals = async (rfp, proposals) => {
  const client = createOpenAIClient();

  const proposalTexts = proposals
    .map((p, idx) => `
Proposal ${idx + 1} (${p.vendorName}):
- Price: ${p.parsedData?.price || 'N/A'} ${p.parsedData?.currency || 'N/A'}
- Payment Terms: ${p.parsedData?.paymentTerms || 'N/A'}
- Delivery Timeline: ${p.parsedData?.deliveryTimeline || 'N/A'}
- Warranty: ${p.parsedData?.warranty || 'N/A'}
- Completeness Score: ${p.parsedData?.completeness || 0}%
- Technical Specs: ${p.parsedData?.technicalSpecs || 'N/A'}
`)
    .join('\n');

  const prompt = `You are an expert procurement manager. Analyze and compare these vendor proposals for an RFP.

RFP Requirements:
Title: ${rfp.title}
Budget: ${rfp.budget} ${rfp.currency}
Description: ${rfp.description}
Key Requirements: ${rfp.paymentTerms}, ${rfp.warrantyRequirements}, ${rfp.deliveryTimeline}

${proposalTexts}

Please provide a comprehensive evaluation:
1. Score each proposal from 0-100 based on price, terms, completeness, and fit to requirements
2. Provide a summary of each proposal
3. List strengths and weaknesses for each
4. Provide an overall recommendation on which vendor to select and why

Return as JSON:
{
  "evaluations": [
    {
      "vendorName": "",
      "score": 0,
      "summary": "",
      "strengths": [],
      "weaknesses": [],
      "priceCompliance": true/false,
      "timelineCompliance": true/false
    }
  ],
  "recommendation": {
    "selectedVendor": "",
    "reasoning": "",
    "riskFactors": [],
    "nextSteps": []
  }
}

Return ONLY valid JSON, no additional text.`;

  try {
    let attempts = 0;
    let lastError = null;
    while (attempts < 3) {
      try {
        const response = await client.chat.completions.create({
          model: 'gpt-3.5-turbo',
          messages: [
            {
              role: 'user',
              content: prompt,
            },
          ],
          temperature: 0.7,
        });

        const content = response.choices[0].message.content;
        const jsonMatch = content.match(/\{[\s\S]*\}/s);
        if (!jsonMatch) {
          throw new Error('Could not extract JSON from response');
        }

        const evaluation = JSON.parse(jsonMatch[0]);
        return evaluation;
      } catch (err) {
        lastError = err;
        const status = err?.response?.status || err?.status || null;
        console.error(`OpenAI evaluateAndCompareProposals attempt ${attempts + 1} failed`, status, err?.response?.data || err?.message || err);
        if (status === 429) {
          await sleep(600 * Math.pow(2, attempts));
          attempts += 1;
          continue;
        }
        break;
      }
    }

    console.warn('Falling back to mock evaluation due to OpenAI errors:', lastError?.message || lastError);
    // basic mock evaluation
    const evaluations = proposals.map((p) => ({
      vendorName: p.vendorName || 'Unknown',
      score: p.parsedData?.completeness ? Math.min(100, p.parsedData.completeness + 10) : 50,
      summary: p.parsedData ? 'Auto-parsed proposal' : 'No detailed parsing available',
      strengths: [],
      weaknesses: [],
      priceCompliance: true,
      timelineCompliance: true,
    }));

    return {
      evaluations,
      recommendation: {
        selectedVendor: evaluations[0]?.vendorName || '',
        reasoning: 'Selected first available vendor as fallback',
        riskFactors: ['Fallback used due to AI quota limits'],
        nextSteps: ['Replace with live AI evaluation once quota restored'],
      },
    };
  } catch (error) {
    console.error('Unhandled error evaluating proposals:', error);
    const evaluations = proposals.map((p) => ({
      vendorName: p.vendorName || 'Unknown',
      score: 50,
      summary: 'Evaluation failed, defaulted',
      strengths: [],
      weaknesses: [],
      priceCompliance: false,
      timelineCompliance: false,
    }));
    return {
      evaluations,
      recommendation: {
        selectedVendor: '',
        reasoning: 'Evaluation unavailable (AI error)',
        riskFactors: ['AI service unavailable'],
        nextSteps: ['Retry evaluation when AI service is available'],
      },
    };
  }
};
