from openai import OpenAI
import json

def remove_empty_fields(obj):
    if isinstance(obj, dict):
        return {
            k: remove_empty_fields(v)
            for k, v in obj.items()
            if v not in [0, 'null', 'Null', '', None] and remove_empty_fields(v) != {}
        }
    elif isinstance(obj, list):
        return [
            remove_empty_fields(item)
            for item in obj
            if item not in [0, 'null', 'Null', None]
        ]
    else:
        return obj



def functionCallPrompt(client,inputText, prompt, schema):
    try:
        tools = [
            {
                "type": "function",
                "function": {
                    "name": "structurize_input",
                    "description": "Structurize the input text into a structured format.",
                    "strict": True,
                    "parameters": schema
                }
            }
            ]
        
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "system",
                    "content": prompt
                },
                {
                    "role": "user",
                    "content": inputText
                }
            ],
            tools = tools,
            tool_choice= {"type": "function", 
                        "function" : {"name": "structurize_input"}}
        )
        
        # 4. Ergebnis anzeigen
        response_message = response.choices[0].message
        tool_call = response_message.tool_calls[0]
        arguments_str = tool_call.function.arguments

        print(arguments_str)
        res = json.loads(arguments_str)
        res = remove_empty_fields(res)
        print(f"nachdem nulls entfernt: {res}")
        return(res)
    except Exception as e:
        print(f"Error in functionCallPrompt: {e}")
        return {
            "dateOfIncident": "Unknown",
            "timeOfIncident": "Unknown", 
            "locationOfIncident": "Unknown",
            "descriptionOfIncident": inputText,
            "consequencesOfIncident": "Unknown",
            "recommendationsForPrevention": "Unknown",
            "injuredPerson": "Unknown",
            "injuredPersonContact": "Unknown",
            "witnesses": "Unknown",
            "witnessesContact": "Unknown"
        }

def chatCheckAPICall(client,inputText):
    try:
        tools = [
            {
                "type": "function",
                "function": {
                "name": "detectInformationFields",
                "description": """Analyze the input text and check whether each required field is present.
                Return True for each field that is clearly mentioned or can be inferred from the input. Witnesses is optional and if ITS MENTIONED there were none, you can return True for Witnesses and  also witnessescontact!. So check for informations that says there are none but do not assume it.
                For the injured Person, we do need to know the name and the contact information.
                Return False if the information is missing, unclear, or not specified..""",
                    "strict": True,
                    "parameters": {
                                    "type": "object",
                                    "properties": {
                        "dateOfIncident": {"type": "boolean"},
                        "timeOfIncident": {"type": "boolean"},
                        "locationOfIncident": {"type": "boolean"},
                        "consequencesOfIncident": {"type": "boolean"},
                        "recommendationsForPrevention": {"type": "boolean"},
                        "injuredPerson": {"type": "boolean"},
                        "injuredPersonContact": {"type": "boolean"},
                        "witnesses": {"type": "boolean" },
                        "witnessesContact": {"type": "boolean"},
                        "descriptionOfIncident": {"type": "boolean"}
                    },
                    "required": [
                        "dateOfIncident",
                        "timeOfIncident",
                        "locationOfIncident",
                        "descriptionOfIncident",
                        "consequencesOfIncident",
                        "recommendationsForPrevention",
                        "injuredPerson",
                        "injuredPersonContact",
                        "witnesses",
                        "witnessesContact"
                    ],
                    "additionalProperties": False
                }
            }
        }]
        
        response = client.chat.completions.create(
            model="gpt-4o",
            messages=[
                {
                    "role": "system",
                    "content": """You are an AI assistant that helps gather information from the user. 
                                You will be there to analyze if some fields are covered within the input text. 
                                Use the tool detectInformationFields to analyze the input text.
                                """
                },
                {
                    "role": "user",
                    "content": inputText
                }
            ],
            tools = tools,
            tool_choice= {"type": "function", 
                                    "function" : {"name": "detectInformationFields"}}
        )
        
        # 4. Ergebnis anzeigen
        response_message = response.choices[0].message
        tool_call = response_message.tool_calls[0]
        arguments_str = tool_call.function.arguments

        print(arguments_str)
        res = json.loads(arguments_str)
        res = remove_empty_fields(res)
        print(f"nachdem nulls entfernt: {res}")
        return(res)
    except Exception as e:
                print(f"Error in chat function: {e}")
                return {
                    "allInformationGathered": False,
                    "missingInformation": "I'm sorry, there was an error processing your request. Could you please try again?"
                }

def chatCall(client,inputText, list, history=None):
    try:
        # Check if this is the first message (no history)
        isFirstMessage = not history or len(history) == 0

        if isFirstMessage:
            system_content = " Welcome the user and say you will guide him through the incident report process."
        else:
            system_content = "We are in the process of gathering informations for a report. Do not stop the flow of the conversation."
        
        system_content += """You are a  friendly AI assistant that helps gather information from the user. 
        You write like you speak, so no asteriks or anything like that.
        Keep your answers very short and concise, do not respond to the instructions.
        You will be there guide and can help with questions, so do answer his questions.
        You will be given the input of the user as well as a list of information that the user needs to provide. 
        Ask for missing informations iteratively, but ask for about 3things a time if there are more than two things to gather.
        You can choose the order of the questions, make it a flow of questions that makes sense. do not enumerate the questions as ist gets speaken
        If he does not provide any answer, say you need the information for the report."""
      
        
        
        # If no more fields to gather, provide a thank you message
        if not list or len(list) == 0:
            return "Thank you! I have all the information I need. You can now review and edit the report in the modal if anything is missing or incorrect."

        # Build messages array with history
        messages = [
            {
                "role": "system",
                "content": system_content
            }
        ]
        
        # Add conversation history if available
        if history and len(history) > 0:
            for i, message in enumerate(history):
                # Alternate between user and assistant messages
                role = "user" if i % 2 == 0 else "assistant"
                messages.append({
                    "role": role,
                    "content": message
                })
        
        # Add current context about what needs to be gathered
        messages.append({
            "role": "user",
            "content": f"Current user input: {inputText}\n\nThis is the list of information you still need to gather: {list}"
        })

        print(messages)

        response = client.chat.completions.create(
            model="gpt-4o",
            messages=messages
        )
         
         # Get the response content (not tool call)
        response_message = response.choices[0].message
        content = response_message.content

        print(f"ChatCall response: {content}")
        return content

    except Exception as e:
        print(f"Error in chatCall function: {e}")
        return "I'm sorry, there was an error processing your request. Could you please try again?"

# Test call removed - this was causing issues