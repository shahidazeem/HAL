import React, { useState, useEffect, useRef } from 'react'
import { useSelector } from 'react-redux'
import { 
  FaSearch, 
  FaPaperPlane, 
  FaPhone, 
  FaVideo, 
  FaPaperclip, 
  FaMicrophone,
  FaMicrophoneSlash,
  FaVideoSlash,
  FaTimes,
  FaEllipsisV,
  FaUser,
  FaFile,
  FaImage,
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaDownload,
  FaTrash,
  FaCheck,
  FaCheckDouble,
  FaClock,
  FaSmile,
  FaThumbsUp,
  FaHeart,
  FaLaugh,
  FaSadTear,
  FaAngry
} from 'react-icons/fa'
import { selectUser } from '../../store/slices/authSlice'

const ChatPage = () => {
  const user = useSelector(selectUser)
  const [selectedChat, setSelectedChat] = useState(null)
  const [message, setMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [isCallActive, setIsCallActive] = useState(false)
  const [isVideoCall, setIsVideoCall] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showFileUpload, setShowFileUpload] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const messagesEndRef = useRef(null)
  const fileInputRef = useRef(null)

  // Mock data - replace with real API calls
  const [chats, setChats] = useState([
    {
      id: 1,
      name: 'John Smith',
      avatar: null,
      lastMessage: 'I have reviewed the contract and found several issues...',
      lastMessageTime: '2 hours ago',
      unreadCount: 2,
      isOnline: true,
      role: 'client'
    },
    {
      id: 2,
      name: 'Sarah Johnson',
      avatar: null,
      lastMessage: 'Please send the property documents as discussed...',
      lastMessageTime: '1 day ago',
      unreadCount: 0,
      isOnline: false,
      role: 'lawyer'
    },
    {
      id: 3,
      name: 'Mike Wilson',
      avatar: null,
      lastMessage: 'The mediation session went well, we have a settlement offer...',
      lastMessageTime: '3 hours ago',
      unreadCount: 1,
      isOnline: true,
      role: 'client'
    }
  ])

  const [messages, setMessages] = useState([
    {
      id: 1,
      senderId: 1,
      senderName: 'John Smith',
      content: 'Hello, I have some questions about my case.',
      timestamp: '10:30 AM',
      type: 'text',
      isRead: true,
      isOwn: false
    },
    {
      id: 2,
      senderId: user?.id,
      senderName: user?.name,
      content: 'Hi John, I\'m here to help. What questions do you have?',
      timestamp: '10:32 AM',
      type: 'text',
      isRead: true,
      isOwn: true
    },
    {
      id: 3,
      senderId: 1,
      senderName: 'John Smith',
      content: 'I have reviewed the contract and found several issues that need to be addressed.',
      timestamp: '10:35 AM',
      type: 'text',
      isRead: false,
      isOwn: false
    },
    {
      id: 4,
      senderId: user?.id,
      senderName: user?.name,
      content: 'I understand. Let me review the contract and get back to you with my analysis.',
      timestamp: '10:40 AM',
      type: 'text',
      isRead: false,
      isOwn: true
    }
  ])

  const [files, setFiles] = useState([
    {
      id: 1,
      name: 'contract_review.pdf',
      type: 'pdf',
      size: '2.3 MB',
      uploadedBy: 'John Smith',
      uploadedAt: '2 hours ago'
    },
    {
      id: 2,
      name: 'property_documents.docx',
      type: 'word',
      size: '1.1 MB',
      uploadedBy: user?.name,
      uploadedAt: '1 day ago'
    }
  ])

  const emojis = [
    { emoji: '👍', name: 'thumbsup' },
    { emoji: '❤️', name: 'heart' },
    { emoji: '😂', name: 'laugh' },
    { emoji: '😢', name: 'sad' },
    { emoji: '😠', name: 'angry' }
  ]

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = () => {
    if (message.trim() && selectedChat) {
      const newMessage = {
        id: Date.now(),
        senderId: user?.id,
        senderName: user?.name,
        content: message,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'text',
        isRead: false,
        isOwn: true
      }
      setMessages([...messages, newMessage])
      setMessage('')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleFileUpload = (event) => {
    const files = event.target.files
    if (files.length > 0) {
      const file = files[0]
      const newFile = {
        id: Date.now(),
        name: file.name,
        type: file.type.split('/')[1],
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        uploadedBy: user?.name,
        uploadedAt: 'Just now'
      }
      setFiles([...files, newFile])
      
      // Add file message
      const newMessage = {
        id: Date.now(),
        senderId: user?.id,
        senderName: user?.name,
        content: `Shared file: ${file.name}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        type: 'file',
        file: newFile,
        isRead: false,
        isOwn: true
      }
      setMessages([...messages, newMessage])
    }
  }

  const handleCall = (isVideo = false) => {
    setIsCallActive(true)
    setIsVideoCall(isVideo)
    setIsMuted(false)
    setIsVideoOff(false)
  }

  const handleEndCall = () => {
    setIsCallActive(false)
    setIsVideoCall(false)
  }

  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf': return <FaFilePdf className="h-6 w-6 text-red-500" />
      case 'doc':
      case 'docx': return <FaFileWord className="h-6 w-6 text-blue-500" />
      case 'xls':
      case 'xlsx': return <FaFileExcel className="h-6 w-6 text-green-500" />
      case 'jpg':
      case 'jpeg':
      case 'png': return <FaImage className="h-6 w-6 text-purple-500" />
      default: return <FaFile className="h-6 w-6 text-gray-500" />
    }
  }

  const filteredChats = chats.filter(chat =>
    chat.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto h-screen flex">
        {/* Sidebar - Chat List */}
        <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Messages</h2>
            <div className="relative">
              <input
                type="text"
                placeholder="Search conversations..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              />
              <FaSearch className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            </div>
          </div>

          {/* Chat List */}
          <div className="flex-1 overflow-y-auto">
            {filteredChats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => setSelectedChat(chat)}
                className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 ${
                  selectedChat?.id === chat.id ? 'bg-blue-50 border-blue-200' : ''
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
                      <FaUser className="h-6 w-6 text-gray-600" />
                    </div>
                    {chat.isOnline && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-start">
                      <h3 className="text-sm font-medium text-gray-900 truncate">{chat.name}</h3>
                      <span className="text-xs text-gray-500">{chat.lastMessageTime}</span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{chat.lastMessage}</p>
                    <div className="flex justify-between items-center mt-1">
                      <span className="text-xs text-gray-500 capitalize">{chat.role}</span>
                      {chat.unreadCount > 0 && (
                        <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-1">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col">
          {selectedChat ? (
            <>
              {/* Chat Header */}
              <div className="bg-white border-b border-gray-200 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                        <FaUser className="h-5 w-5 text-gray-600" />
                      </div>
                      {selectedChat.isOnline && (
                        <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-medium text-gray-900">{selectedChat.name}</h3>
                      <p className="text-sm text-gray-500 capitalize">{selectedChat.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCall(false)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
                    >
                      <FaPhone className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleCall(true)}
                      className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
                    >
                      <FaVideo className="h-5 w-5" />
                    </button>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full">
                      <FaEllipsisV className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Messages Area */}
              <div className="flex-1 overflow-y-auto p-4 bg-gray-50">
                <div className="space-y-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.isOwn ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-xs lg:max-w-md ${msg.isOwn ? 'order-2' : 'order-1'}`}>
                        {!msg.isOwn && (
                          <p className="text-xs text-gray-500 mb-1">{msg.senderName}</p>
                        )}
                        <div
                          className={`p-3 rounded-lg ${
                            msg.isOwn
                              ? 'bg-blue-600 text-white'
                              : 'bg-white text-gray-900 border border-gray-200'
                          }`}
                        >
                          {msg.type === 'file' ? (
                            <div className="flex items-center space-x-2">
                              {getFileIcon(msg.file.type)}
                              <div className="flex-1">
                                <p className="text-sm font-medium">{msg.file.name}</p>
                                <p className="text-xs opacity-75">{msg.file.size}</p>
                              </div>
                              <button className="p-1 hover:bg-black hover:bg-opacity-20 rounded">
                                <FaDownload className="h-4 w-4" />
                              </button>
                            </div>
                          ) : (
                            <p className="text-sm">{msg.content}</p>
                          )}
                        </div>
                        <div className={`flex items-center space-x-1 mt-1 ${msg.isOwn ? 'justify-end' : 'justify-start'}`}>
                          <span className="text-xs text-gray-500">{msg.timestamp}</span>
                          {msg.isOwn && (
                            <span className="text-xs">
                              {msg.isRead ? (
                                <FaCheckDouble className="h-3 w-3 text-blue-500" />
                              ) : (
                                <FaCheck className="h-3 w-3 text-gray-400" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>
              </div>

              {/* Message Input */}
              <div className="bg-white border-t border-gray-200 p-4">
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
                  >
                    <FaSmile className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full"
                  >
                    <FaPaperclip className="h-5 w-5" />
                  </button>
                  <div className="flex-1">
                    <textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type a message..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 resize-none"
                      rows="1"
                    />
                  </div>
                  <button
                    onClick={handleSendMessage}
                    disabled={!message.trim()}
                    className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <FaPaperPlane className="h-4 w-4" />
                  </button>
                </div>

                {/* Emoji Picker */}
                {showEmojiPicker && (
                  <div className="mt-2 p-2 bg-gray-100 rounded-md">
                    <div className="flex space-x-2">
                      {emojis.map((emoji) => (
                        <button
                          key={emoji.name}
                          onClick={() => {
                            setMessage(message + emoji.emoji)
                            setShowEmojiPicker(false)
                          }}
                          className="p-2 hover:bg-white rounded-md text-lg"
                        >
                          {emoji.emoji}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Hidden file input */}
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                  multiple
                />
              </div>
            </>
          ) : (
            /* No Chat Selected */
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <FaComments className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">Select a conversation</h3>
                <p className="text-gray-500">Choose a chat from the sidebar to start messaging</p>
              </div>
            </div>
          )}
        </div>

        {/* Call Interface */}
        {isCallActive && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
              <div className="text-center">
                <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FaUser className="h-10 w-10 text-gray-600" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {isVideoCall ? 'Video Call' : 'Voice Call'}
                </h3>
                <p className="text-gray-500 mb-6">Calling {selectedChat?.name}...</p>
                
                <div className="flex justify-center space-x-4">
                  <button
                    onClick={() => setIsMuted(!isMuted)}
                    className={`p-3 rounded-full ${
                      isMuted ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {isMuted ? <FaMicrophoneSlash className="h-5 w-5" /> : <FaMicrophone className="h-5 w-5" />}
                  </button>
                  
                  {isVideoCall && (
                    <button
                      onClick={() => setIsVideoOff(!isVideoOff)}
                      className={`p-3 rounded-full ${
                        isVideoOff ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'
                      }`}
                    >
                      {isVideoOff ? <FaVideoSlash className="h-5 w-5" /> : <FaVideo className="h-5 w-5" />}
                    </button>
                  )}
                  
                  <button
                    onClick={handleEndCall}
                    className="p-3 bg-red-500 text-white rounded-full hover:bg-red-600"
                  >
                    <FaTimes className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatPage


