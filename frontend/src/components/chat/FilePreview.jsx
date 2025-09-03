import React from 'react'
import { FiX, FiFile, FiImage, FiVideo, FiMusic } from 'react-icons/fi'

const FilePreview = ({ files, onRemove, onClose }) => {
  const getFileIcon = (file) => {
    if (file.type.startsWith('image/')) {
      return <FiImage className="w-8 h-8 text-blue-600" />
    } else if (file.type.startsWith('video/')) {
      return <FiVideo className="w-8 h-8 text-purple-600" />
    } else if (file.type.startsWith('audio/')) {
      return <FiMusic className="w-8 h-8 text-green-600" />
    } else {
      return <FiFile className="w-8 h-8 text-gray-600" />
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const getFilePreview = (file) => {
    if (file.type.startsWith('image/')) {
      return (
        <img
          src={URL.createObjectURL(file)}
          alt={file.name}
          className="w-full h-32 object-cover rounded-lg"
        />
      )
    }
    return (
      <div className="w-full h-32 bg-gray-100 rounded-lg flex items-center justify-center">
        {getFileIcon(file)}
      </div>
    )
  }

  return (
    <div className="border-t border-gray-200 p-4 bg-gray-50">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-medium text-gray-900">
          Selected Files ({files.length})
        </h3>
        <button
          onClick={onClose}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <FiX className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 max-h-40 overflow-y-auto">
        {files.map((file, index) => (
          <div key={index} className="relative bg-white rounded-lg border border-gray-200 p-2">
            {/* File Preview */}
            <div className="mb-2">
              {getFilePreview(file)}
            </div>

            {/* File Info */}
            <div className="text-center">
              <p className="text-xs font-medium text-gray-900 truncate" title={file.name}>
                {file.name}
              </p>
              <p className="text-xs text-gray-500">
                {formatFileSize(file.size)}
              </p>
            </div>

            {/* Remove Button */}
            <button
              onClick={() => onRemove(index)}
              className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
            >
              <FiX className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>

      {files.length > 0 && (
        <div className="mt-3 text-xs text-gray-500">
          Total size: {formatFileSize(files.reduce((total, file) => total + file.size, 0))}
        </div>
      )}
    </div>
  )
}

export default FilePreview




