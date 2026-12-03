from langgraph.graph import StateGraph, START, END
from langgraph.prebuilt import ToolNode
from app.graphs.state import BankingState
from langchain.tools import tool
from langchain_ollama import ChatOllama

account_graph = None

accounts_data = [
    {"customer_id": 111, "balance": 20000},
    {"customer_id": 222, "balance": 15000}
]

@tool
def get_account_details(customer_id: int):
    """Finds the account details for a given customer ID."""
    for account in accounts_data:
        if account["customer_id"] == customer_id:
            return f"Customer ID: {account['customer_id']}, Balance: {account['balance']}"
    return "Account not found."



ALL_TOOLS = [get_account_details]
model = ChatOllama(model="llama3.2")
model_with_tools = model.bind_tools(ALL_TOOLS)


def build_account_graph(checkpointer):
    account_graph_builder = StateGraph(BankingState)

    def account_operations_node(state: BankingState):
        """Performs all account related operations like account details, balance enquiry, etc."""
        response = model_with_tools.invoke(state['messages'])
        return {"messages": [response], "execution_status": "COMPLETED"}
        return {
            "response": "Account operations executed successfully.",
            "execution_status": "COMPLETED"
        }

    def route_after_account_node(state: BankingState) -> str:
        """Route to tool when model produces tool calls, else route to end node."""
        last_message = state['messages'][-1]
        if getattr(last_message, 'tool_calls', None):
            return "tools"
        else:
            return END
    
    # Node registration
    account_graph_builder.add_node("account_operations", account_operations_node)
    account_graph_builder.add_node("route_after_account", route_after_account_node)
    account_graph_builder.add_node("tools", ToolNode(ALL_TOOLS))
    
    # Add edges to nodes
    account_graph_builder.add_edge(START, "account_operations")

    account_graph_builder.add_conditional_edges(
        "account_operations",
        route_after_account_node,
        {
            "tools": "tools",
            END: END
        }
    )

    
    account_graph_builder.add_edge("tools", "account_operations")
    
    global account_graph
    account_graph = account_graph_builder.compile(checkpointer=checkpointer)
    return account_graph