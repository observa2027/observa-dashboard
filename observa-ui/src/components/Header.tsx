
import "./Header.scss";

interface HeaderProps {
    applicationName: string;
}

const Header = ({ applicationName }: HeaderProps) => {
    return (
        <header className="app-header">
            <div className="header-application">
                <span className="header-label">APPLICATION</span>
                <h2>{applicationName}</h2>
            </div>

            <div className="header-actions">
                <span className="environment-label">MONITORING</span>
                <div className="user-avatar">A</div>
            </div>
        </header>
    );
};

export default Header;
