PROMPT = """You are an AI assistant that helps categorize hotel incident reports. Extract and structure the information from the given input into the following hotel injury report schema. Only include fields that are clearly mentioned in the input. If a field is not mentioned, omit it from the response. Be precise and accurate in extracting the information."""

SCHEMA = {
  "type": "object",
  "properties": {
    "dateOfIncident": {
      "type": "string",
      "format": "date",
      "description": "The date when the incident occurred (YYYY-MM-DD)"
    },
    "timeOfIncident": {
      "type": "string",
      "format": "time",
      "description": "The time when the incident occurred (HH:MM:SS)"
    },
    "locationOfIncident": {
      "type": "string",
      "description": "The location where the incident occurred"
    },
    "descriptionOfIncident": {
      "type": "string",
      "description": "A detailed description of the incident"
    },
    "consequencesOfIncident": {
      "type": "string",
      "description": "The consequences of the incident"
    },
    "recommendationsForPrevention": {
      "type": "string",
      "description": "Recommendations for preventing similar incidents in the future"
    },
    "injuredPerson": {
      "type": "string",
      "description": "The name of the person who was injured"
    },
    "injuredPersonContact": {
      "type": "string",
      "description": "The contact number of the person who was injured"
    },
    "witnesses": {
      "type": "string",
      "description": "The name of the witness to the incident"
    },
    "witnessesContact": {
      "type": "string",
      "description": "The contact number of the witness to the incident"
    }
  },
  "required": ["dateOfIncident", "timeOfIncident", "locationOfIncident", "descriptionOfIncident", "consequencesOfIncident", "recommendationsForPrevention", "injuredPerson", "injuredPersonContact", "witnesses", "witnessesContact"],
  "additionalProperties": False
}
