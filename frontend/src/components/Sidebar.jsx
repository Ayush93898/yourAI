import {
  PanelLeftIcon,
  PenSquare,
  Plus,
  MessageSquare,
  User,
  LogOut,
  Coins,
  PanelRight,
  Menu,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { getConversations } from "../features/getConversation.js";
import { useDispatch, useSelector } from "react-redux";
import {
  addConversation,
  setConversation,
  setSelectedConversation,
} from "../redux/conversationSlice.js";
import { createConversation } from "../features/createConversation.js";
import { logOut } from "../features/logOut.js";
import { setUserdata } from "../redux/userSlice.js";
import { setMessages } from "../redux/messageSlice.js";

function Sidebar({ onOpenBilling }) {
  const [imageError, setImageError] = useState(false);
  const [collapsed, setCollapsed] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reduceMotion = useReducedMotion();

  const dispatch = useDispatch();

  const { conversations, selectedConversation } = useSelector(
    (state) => state.conversation,
  );
  const { userData } = useSelector((state) => state.user);

  useEffect(() => {
    setImageError(false);
  }, [userData?.avatar]);

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const data = await getConversations();
        dispatch(setConversation(data));
      } catch (error) {
        console.error("Failed to fetch conversations:", error);
      }
    };

    fetchConversations();
  }, [userData?._id]);

  const handleCreateConversation = async () => {
    try {
      const data = await createConversation();
      if (!data?._id) throw new Error("Conversation creation failed");

      dispatch(addConversation(data));
      dispatch(setSelectedConversation(data));
      dispatch(setMessages([]));
      setMobileOpen(false);
    } catch (error) {
      console.error("Failed to create conversation:", error);
    }
  };

  const collapsedSidebar = (
      <motion.div
        key="collapsed-sidebar"
        initial={false}
        animate={{
          width: collapsed ? 60 : 0,
          opacity: collapsed ? 1 : 0,
        }}
        inert={!collapsed}
        aria-hidden={!collapsed}
        style={{ pointerEvents: collapsed ? "auto" : "none" }}
        transition={{
          width: {
            duration: reduceMotion ? 0 : 0.32,
            ease: [0.22, 1, 0.36, 1],
          },
          opacity: {
            duration: reduceMotion ? 0 : 0.2,
            ease: "easeOut",
          },
        }}
        className="hidden h-screen shrink-0 flex-col items-center gap-1 overflow-hidden border-r border-white/[0.07] bg-[#0c0e12] py-4 lg:flex"
      >
        <motion.button
          type="button"
          aria-label="Expand sidebar"
          title="Expand sidebar"
          className="mb-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-none bg-transparent text-slate-500 transition-colors hover:bg-white/[0.05] hover:text-slate-200"
          whileHover={reduceMotion ? undefined : { scale: 1.06 }}
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
          onClick={() => setCollapsed(false)}
        >
          <PanelRight size={18} />
        </motion.button>

        <motion.button
          type="button"
          aria-label="Create new chat"
          title="New chat"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border-none bg-transparent text-slate-400 transition-colors hover:bg-white/[0.06] hover:text-white"
          whileHover={reduceMotion ? undefined : { scale: 1.06 }}
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
          onClick={handleCreateConversation}
        >
          <Plus size={17} />
        </motion.button>

        <div className="flex-1 overflow-y-auto px-2.5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden pt-1">
          {conversations.map((conv) => {
            const isActive = selectedConversation?._id === conv?._id;
            return (
              <button
                type="button"
                key={conv?._id}
                aria-label={conv?.title || "New Chat"}
                title={conv?.title || "New Chat"}
                aria-pressed={isActive}
                onClick={() => dispatch(setSelectedConversation(conv))}
                className={`mb-1 flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors ${
                  isActive
                    ? "border-indigo-400/20 bg-indigo-400/[0.1]"
                    : "border-transparent bg-transparent hover:bg-white/[0.05]"
                }`}
              >
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? "bg-indigo-400/[0.12] text-indigo-300"
                      : "bg-white/[0.04] text-slate-500"
                  }`}
                >
                  <MessageSquare size={13} />
                </div>
              </button>
            );
          })}
        </div>
        <div className="relative shrink-0">
          {userData?.avatar && !imageError ? (
            <img
              className="h-9 w-9 rounded-xl border border-white/10 object-cover"
              src={userData?.avatar}
              alt=""
              onError={() => setImageError(true)}
            />
          ) : (
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5">
              <User size={15} className="text-slate-400" />
            </div>
          )}
        </div>
      </motion.div>
  );

  return (
    <>
      {collapsedSidebar}
      {!mobileOpen && (
        <motion.button
          type="button"
          aria-label="Open sidebar"
          className="lg:hidden fixed top-3.5 left-4 z-40 flex items-center justify-center w-8 h-8 rounded-lg bg-[#0d0f14] border border-white/10 text-slate-400 hover:text-slate-200 transition-colors duration-150 cursor-pointer"
          whileHover={reduceMotion ? undefined : { scale: 1.05 }}
          whileTap={reduceMotion ? undefined : { scale: 0.94 }}
          transition={{ duration: reduceMotion ? 0 : 0.16 }}
          onClick={() => setMobileOpen(true)}
        >
          <Menu size={14} />
        </motion.button>
      )}
      <AnimatePresence>
        {mobileOpen && (
          <motion.button
            type="button"
            aria-label="Close sidebar"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: "easeOut" }}
            className="lg:hidden fixed inset-0 z-40 border-0 bg-black/50 p-0 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>
      <motion.div
        inert={collapsed && !mobileOpen}
        aria-hidden={collapsed && !mobileOpen}
        className={`fixed inset-y-0 left-0 z-50 h-screen w-[min(84vw,288px)] shrink-0 overflow-hidden border-r border-white/[0.07] bg-[#0c0e12] transition-transform duration-300 lg:static lg:transition-[width] lg:duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"} ${collapsed ? "lg:w-0 lg:border-r-0" : "lg:w-[272px]"}`}
      >
        <motion.div
          animate={
            collapsed && !mobileOpen
              ? { opacity: 0, x: -8 }
              : { opacity: 1, x: 0 }
          }
          transition={{
            duration: reduceMotion ? 0 : 0.26,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="flex h-full flex-col"
        >
          {/* header */}
          <div className="flex items-center gap-2 border-b border-white/[0.07] px-4 py-4">
            <button
              type="button"
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="hidden h-8 w-8 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-500 transition-colors hover:bg-white/5 hover:text-slate-200 lg:flex"
              onClick={() => setCollapsed(true)}
            >
              <PanelLeftIcon size={17} />
            </button>
            <span className="whitespace-nowrap text-lg font-semibold tracking-tight">
              SinceWhen<span className="text-indigo-300">.AI</span>
            </span>
            <span className="shrink-0 rounded-full border border-white/8 bg-white/4 px-2 py-0.5 text-[10px] font-medium tracking-wide text-slate-400">
              {userData?.plan || "free"}
            </span>
            <button
              type="button"
              aria-label="Create new chat"
              title="New chat"
              className="ml-auto flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-400 transition-colors hover:bg-white/5 hover:text-white lg:ml-0"
              onClick={handleCreateConversation}
            >
              <PenSquare size={16} />
            </button>
            <button
              type="button"
              aria-label="Close sidebar"
              title="Close sidebar"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border-none bg-transparent text-slate-400 hover:bg-white/5 lg:hidden"
              onClick={() => setMobileOpen(false)}
            >
              <X size={16} />
            </button>
          </div>

          {/* new-chat btn */}
          <div className="px-4 pt-4 pb-1">
            <motion.button
              type="button"
              className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-indigo-400/20 bg-indigo-400/12 px-3 text-sm font-semibold text-indigo-100 transition-[background-color,border-color,transform] duration-150 hover:border-indigo-300/30 hover:bg-indigo-400/17"
              whileHover={reduceMotion ? undefined : { y: -1 }}
              whileTap={reduceMotion ? undefined : { scale: 0.985 }}
              transition={{ duration: reduceMotion ? 0 : 0.16 }}
              onClick={handleCreateConversation}
            >
              <Plus size={15} />
              New Chat
            </motion.button>
          </div>

          {/* conversation */}
          {conversations.length == 0 ? (
            <div className="px-5 pb-1.5 pt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              No Recent Conversations
            </div>
          ) : (
            <div className="px-5 pb-1.5 pt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
              Recents
            </div>
          )}
          {/* conversation map */}
          <motion.div
            className="flex-1 overflow-y-auto px-2.5 pb-2 scrollbar-none [&::-webkit-scrollbar]:hidden"
            initial="hidden"
            animate="visible"
            variants={{
              hidden: {},
              visible: {
                transition: reduceMotion
                  ? { duration: 0 }
                  : { delayChildren: 0.04, staggerChildren: 0.035 },
              },
            }}
          >
            {conversations.map((conv) => {
              const isActive = selectedConversation?._id === conv?._id;
              return (
                <motion.button
                  type="button"
                  key={conv?._id}
                  title={conv?.title || "New Chat"}
                  variants={{
                    hidden: { opacity: 0, y: reduceMotion ? 0 : 7 },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: reduceMotion ? 0 : 0.22,
                        ease: [0.22, 1, 0.36, 1],
                      },
                    },
                  }}
                  whileHover={reduceMotion ? undefined : { x: 2 }}
                  whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                  aria-pressed={isActive}
                  onClick={() => {
                    dispatch(setSelectedConversation(conv));
                    setMobileOpen(false);
                  }}
                  className={`group mb-1 flex w-full cursor-pointer items-center gap-3 rounded-xl border px-3 py-2 text-left transition-[background-color,border-color] duration-150 ${
                    isActive
                      ? "border-indigo-400/25 bg-indigo-400/11 hover:bg-indigo-400/[0.14]"
                      : "border-transparent bg-transparent hover:border-white/5 hover:bg-white/4.5"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                      isActive
                        ? "bg-indigo-400/[0.14] text-indigo-300"
                        : "bg-white/[0.04] text-slate-500 group-hover:text-slate-300"
                    }`}
                  >
                    <MessageSquare size={13} />
                  </div>

                  <span
                    className={`truncate text-[13px] font-medium transition-colors ${isActive ? "text-slate-100" : "text-slate-400 group-hover:text-slate-200"}`}
                  >
                    {conv.title || "New Chat"}
                  </span>
                </motion.button>
              );
            })}
          </motion.div>

          {/* divider for footer */}
          <div className="mx-3 h-px bg-white/[0.07]" />
          <div className="px-3 py-3">
            {userData ? (
              <div className="flex items-center gap-2.5 rounded-xl px-2 py-2 transition-colors hover:bg-white/4">
                <div className="relative shrink-0">
                  {userData?.avatar && !imageError ? (
                    <img
                      className="h-9 w-9 rounded-xl border border-white/10 object-cover"
                      src={userData?.avatar}
                      alt=""
                      onError={() => setImageError(true)}
                    />
                  ) : (
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.05]">
                      <User size={15} className="text-slate-400" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    title={userData?.name || "user"}
                    className="truncate text-[13.5px] font-semibold text-slate-100"
                  >
                    {userData?.name || "user"}
                  </p>
                  <p className="text-[11px] text-slate-600 mt-px">
                    {userData?.plan || "free"}
                  </p>
                </div>
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Open billing"
                    onClick={onOpenBilling}
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-amber-400 transition-colors hover:bg-white/6 hover:text-amber-300"
                  >
                    <Coins size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Log out"
                    className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border-none bg-transparent text-slate-500 transition-colors hover:bg-white/6 hover:text-slate-200"
                    onClick={() => {
                      logOut();
                      dispatch(setUserdata(null));
                    }}
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              </div>
            ) : (
              <button type="button" className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-100">
                Login
              </button>
            )}
          </div>
        </motion.div>
      </motion.div>
    </>
  );
}

export default Sidebar;
