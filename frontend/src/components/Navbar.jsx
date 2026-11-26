import { MessageSquare } from 'lucide-react'
import { useSelector } from 'react-redux'

function Navbar() {
   const {selectedConversation}=useSelector(state=>state.conversation)
   const {messages}=useSelector(state=>state.message)
  return (
    <>
    {selectedConversation &&  <div className='flex h-14 items-center gap-3 border-b border-white/[0.07] bg-[#0c0e12] px-4 sm:px-6'>
      <div className='flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-indigo-400/15 bg-indigo-400/[0.08]'>
        <MessageSquare size={14} className="text-indigo-300"/>
      </div>
      <div
        title={selectedConversation?.title || "New Chat"}
        className='min-w-0 flex-1 truncate text-sm font-semibold tracking-tight text-slate-100'
      >
        {selectedConversation?.title || "New Chat"}
      </div>
      {messages?.length > 0 && (
        <div className='ml-auto shrink-0 rounded-full border border-white/[0.07] bg-white/[0.03] px-2.5 py-1 text-[11px] font-medium tabular-nums text-slate-500'>
          {messages.length} {messages.length === 1 ? "message" : "messages"}
        </div>
      )}
    </div>}
    </>
  )
}

export default Navbar