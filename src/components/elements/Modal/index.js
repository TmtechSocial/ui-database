const Modal = ({ onClose, title, onSave, children, width = "max-w-md" }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className={`bg-primary rounded-lg shadow-lg w-full h-auto ${width} mx-4`}>
        {/* Header Modal */}
        <div className="flex justify-between items-center p-6 border-b border-border">
          <h2 className="text-xl font-bold text-textPrimary">{title}</h2>
          <button
            onClick={onClose}
            className="text-textSecondary hover:text-textPrimary"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Body Modal */}
        <div className="p-6">{children}</div>

        {/* Footer Modal */}
        <div className="flex justify-end p-6 border-t border-border">
          <button
            onClick={onClose}
            className="px-4 py-2 text-textSecondary hover:text-textPrimary mr-2"
          >
            Batal
          </button>
          <button
            onClick={onSave}
            className="px-4 py-2 bg-accent text-primary rounded-md hover:bg-accentHover"
          >
            Simpan
          </button>
        </div>
      </div>
    </div>
  );
};

export default Modal