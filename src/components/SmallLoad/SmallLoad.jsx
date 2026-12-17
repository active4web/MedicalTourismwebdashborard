import "./SmallLoad.scss";
import { Loader2 } from "lucide-react";

const SmallLoad = () => {
    return (
        <div className="loading-btn">
            <Loader2 className="spin" />
        </div>
    );
};

export default SmallLoad;
