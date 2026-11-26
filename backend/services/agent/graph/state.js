import {Annotation} from "@langchain/langgraph"

export const agentState = Annotation.Root({
    prompt:Annotation(),
    aiResponse:Annotation(),
    agent:Annotation(), // that tells konsa agent use me hai
    conversationId:Annotation(),
    userId: Annotation(),
    searchResults:Annotation(),
    images:Annotation(),
    artifacts: Annotation(),
    file:Annotation()
})
