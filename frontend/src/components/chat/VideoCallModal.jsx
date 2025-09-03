import React, { useState, useEffect, useRef } from 'react'
import { 
  FiX, 
  FiMic, 
  FiMicOff, 
  FiVideo, 
  FiVideoOff, 
  FiPhone,
  FiPhoneOff,
  FiMonitor,
  FiSettings,
  FiMaximize,
  FiMinimize,
  FiMessageCircle,
  FiUsers
} from 'react-icons/fi'
import toast from 'react-hot-toast'

const VideoCallModal = ({ lawyer, onClose, onChatOpen }) => {
  const [isCallActive, setIsCallActive] = useState(false)
  const [isConnecting, setIsConnecting] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isVideoOff, setIsVideoOff] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [callDuration, setCallDuration] = useState(0)
  const [connectionQuality, setConnectionQuality] = useState('good')
  const [isScreenSharing, setIsScreenSharing] = useState(false)
  const [participants, setParticipants] = useState([])
  const [showSettings, setShowSettings] = useState(false)
  const [showChat, setShowChat] = useState(false)

  const localVideoRef = useRef(null)
  const remoteVideoRef = useRef(null)
  const localStreamRef = useRef(null)
  const peerConnectionRef = useRef(null)
  const callTimerRef = useRef(null)
  const modalRef = useRef(null)

  useEffect(() => {
    initializeCall()
    
    return () => {
      endCall()
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (isCallActive) {
      // Start call timer
      callTimerRef.current = setInterval(() => {
        setCallDuration(prev => prev + 1)
      }, 1000)
    } else {
      if (callTimerRef.current) {
        clearInterval(callTimerRef.current)
      }
    }
  }, [isCallActive])

  const initializeCall = async () => {
    try {
      setIsConnecting(true)
      
      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true
      })
      
      localStreamRef.current = stream
      
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream
      }
      
      // Initialize WebRTC peer connection
      const configuration = {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
      
      peerConnectionRef.current = new RTCPeerConnection(configuration)
      
      // Add local stream to peer connection
      stream.getTracks().forEach(track => {
        peerConnectionRef.current.addTrack(track, stream)
      })
      
      // Handle remote stream
      peerConnectionRef.current.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0]
        }
      }
      
      // Simulate connection for demo
      setTimeout(() => {
        setIsConnecting(false)
        setIsCallActive(true)
        toast.success(`Connected to ${lawyer.userId?.name}`)
      }, 2000)
      
    } catch (error) {
      console.error('Failed to initialize call:', error)
      toast.error('Failed to access camera/microphone')
      setIsConnecting(false)
    }
  }

  const toggleMute = () => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks()
      audioTracks.forEach(track => {
        track.enabled = isMuted
      })
      setIsMuted(!isMuted)
    }
  }

  const toggleVideo = () => {
    if (localStreamRef.current) {
      const videoTracks = localStreamRef.current.getVideoTracks()
      videoTracks.forEach(track => {
        track.enabled = isVideoOff
      })
      setIsVideoOff(!isVideoOff)
    }
  }

  const toggleScreenShare = async () => {
    try {
      if (!isScreenSharing) {
        // Start screen sharing
        const screenStream = await navigator.mediaDevices.getDisplayMedia({
          video: true,
          audio: true
        })
        
        // Replace video track
        const videoTrack = screenStream.getVideoTracks()[0]
        const sender = peerConnectionRef.current.getSenders().find(
          s => s.track && s.track.kind === 'video'
        )
        
        if (sender) {
          await sender.replaceTrack(videoTrack)
        }
        
        setIsScreenSharing(true)
        
        // Handle screen share end
        videoTrack.onended = () => {
          stopScreenShare()
        }
        
      } else {
        stopScreenShare()
      }
    } catch (error) {
      console.error('Screen sharing failed:', error)
      toast.error('Screen sharing not supported')
    }
  }

  const stopScreenShare = async () => {
    try {
      // Get camera stream again
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: false
      })
      
      const videoTrack = cameraStream.getVideoTracks()[0]
      const sender = peerConnectionRef.current.getSenders().find(
        s => s.track && s.track.kind === 'video'
      )
      
      if (sender) {
        await sender.replaceTrack(videoTrack)
      }
      
      setIsScreenSharing(false)
    } catch (error) {
      console.error('Failed to stop screen sharing:', error)
    }
  }

  const toggleFullscreen = () => {
    if (!isFullscreen) {
      if (modalRef.current?.requestFullscreen) {
        modalRef.current.requestFullscreen()
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen()
      }
    }
    setIsFullscreen(!isFullscreen)
  }

  const endCall = () => {
    // Stop all media tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop())
    }
    
    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close()
    }
    
    setIsCallActive(false)
    setCallDuration(0)
    
    toast.success('Call ended')
    onClose()
  }

  const formatCallDuration = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const getConnectionQualityColor = () => {
    switch (connectionQuality) {
      case 'excellent': return 'text-green-500'
      case 'good': return 'text-green-400'
      case 'fair': return 'text-yellow-500'
      case 'poor': return 'text-red-500'
      default: return 'text-gray-500'
    }
  }

  return (
    <div 
      ref={modalRef}
      className={`fixed inset-0 bg-gray-900 z-50 flex flex-col ${
        isFullscreen ? '' : 'p-4'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-800 text-white">
        <div className="flex items-center space-x-3">
          <img
            src={lawyer.profileImage?.url || '/default-avatar.png'}
            alt={lawyer.userId?.name}
            className="w-8 h-8 rounded-full object-cover"
          />
          <div>
            <h3 className="font-medium">{lawyer.userId?.name}</h3>
            <div className="flex items-center space-x-2 text-sm">
              {isCallActive && (
                <>
                  <span className="text-green-400">●</span>
                  <span>{formatCallDuration(callDuration)}</span>
                  <span className="text-gray-400">•</span>
                </>
              )}
              <span className={getConnectionQualityColor()}>
                {isConnecting ? 'Connecting...' : 
                 isCallActive ? connectionQuality : 'Disconnected'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowChat(!showChat)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <FiMessageCircle className="w-5 h-5" />
          </button>
          <button
            onClick={toggleFullscreen}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            {isFullscreen ? <FiMinimize className="w-5 h-5" /> : <FiMaximize className="w-5 h-5" />}
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <FiSettings className="w-5 h-5" />
          </button>
          {!isFullscreen && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
            >
              <FiX className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>

      {/* Video Area */}
      <div className="flex-1 relative bg-black">
        {/* Remote Video (Main) */}
        <video
          ref={remoteVideoRef}
          autoPlay
          playsInline
          className="w-full h-full object-cover"
        />
        
        {/* Remote Video Placeholder */}
        {!isCallActive && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
            <div className="text-center text-white">
              <img
                src={lawyer.profileImage?.url || '/default-avatar.png'}
                alt={lawyer.userId?.name}
                className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-4 border-gray-600"
              />
              <h3 className="text-xl font-semibold mb-2">{lawyer.userId?.name}</h3>
              <p className="text-gray-400">
                {isConnecting ? 'Connecting...' : 'Waiting to connect'}
              </p>
              {isConnecting && (
                <div className="mt-4">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto"></div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Local Video (Picture in Picture) */}
        <div className="absolute top-4 right-4 w-48 h-36 bg-gray-800 rounded-lg overflow-hidden border-2 border-gray-600">
          <video
            ref={localVideoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
          {isVideoOff && (
            <div className="absolute inset-0 bg-gray-800 flex items-center justify-center">
              <FiVideoOff className="w-8 h-8 text-gray-400" />
            </div>
          )}
        </div>

        {/* Screen Sharing Indicator */}
        {isScreenSharing && (
          <div className="absolute top-4 left-4 bg-blue-600 text-white px-3 py-1 rounded-lg text-sm">
            <FiMonitor className="w-4 h-4 inline mr-2" />
            You're sharing your screen
          </div>
        )}

        {/* Connection Quality */}
        <div className="absolute top-4 left-1/2 transform -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded-lg text-sm">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              connectionQuality === 'excellent' ? 'bg-green-500' :
              connectionQuality === 'good' ? 'bg-green-400' :
              connectionQuality === 'fair' ? 'bg-yellow-500' :
              'bg-red-500'
            }`}></div>
            <span className="capitalize">{connectionQuality}</span>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-gray-800 p-4">
        <div className="flex items-center justify-center space-x-4">
          {/* Mute Button */}
          <button
            onClick={toggleMute}
            className={`p-3 rounded-full transition-colors ${
              isMuted 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
            title={isMuted ? 'Unmute' : 'Mute'}
          >
            {isMuted ? 
              <FiMicOff className="w-6 h-6 text-white" /> : 
              <FiMic className="w-6 h-6 text-white" />
            }
          </button>

          {/* Video Button */}
          <button
            onClick={toggleVideo}
            className={`p-3 rounded-full transition-colors ${
              isVideoOff 
                ? 'bg-red-600 hover:bg-red-700' 
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
            title={isVideoOff ? 'Turn on camera' : 'Turn off camera'}
          >
            {isVideoOff ? 
              <FiVideoOff className="w-6 h-6 text-white" /> : 
              <FiVideo className="w-6 h-6 text-white" />
            }
          </button>

          {/* Screen Share Button */}
          <button
            onClick={toggleScreenShare}
            className={`p-3 rounded-full transition-colors ${
              isScreenSharing 
                ? 'bg-blue-600 hover:bg-blue-700' 
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
            title={isScreenSharing ? 'Stop sharing' : 'Share screen'}
          >
            <FiMonitor className="w-6 h-6 text-white" />
          </button>

          {/* End Call Button */}
          <button
            onClick={endCall}
            className="p-3 bg-red-600 hover:bg-red-700 rounded-full transition-colors"
            title="End call"
          >
            <FiPhoneOff className="w-6 h-6 text-white" />
          </button>

          {/* Chat Button */}
          <button
            onClick={() => setShowChat(!showChat)}
            className={`p-3 rounded-full transition-colors ${
              showChat 
                ? 'bg-primary-600 hover:bg-primary-700' 
                : 'bg-gray-600 hover:bg-gray-700'
            }`}
            title="Toggle chat"
          >
            <FiMessageCircle className="w-6 h-6 text-white" />
          </button>
        </div>
      </div>

      {/* Chat Sidebar */}
      {showChat && (
        <div className="absolute right-0 top-0 bottom-0 w-80 bg-white shadow-lg border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Chat</h3>
          </div>
          <div className="flex-1 p-4">
            <p className="text-gray-500 text-center">
              Chat during video call will be available soon
            </p>
          </div>
        </div>
      )}

      {/* Settings Panel */}
      {showSettings && (
        <div className="absolute left-0 top-16 bottom-16 w-80 bg-white shadow-lg border-r border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Call Settings</h3>
          </div>
          <div className="flex-1 p-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Camera
              </label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option>Default Camera</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Microphone
              </label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option>Default Microphone</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Speaker
              </label>
              <select className="w-full border border-gray-300 rounded-lg px-3 py-2">
                <option>Default Speaker</option>
              </select>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default VideoCallModal



