import { X } from "lucide-react";
import "./PopupModel.scss";

const PopupModel = ({ children, closePopup }) => {
    return (
        <div className="popup-model">
            <div className="content">
                <button className="close" onClick={() => closePopup(false)}>
                    <X />
                </button>
                {children}
            </div>
        </div>
    );
}

export default PopupModel;