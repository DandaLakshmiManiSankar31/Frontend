import Logo from "../../assets/img/Favicon-color.png";

export default function Spinner() {
  return (
    <div className="relative">
       <img src={Logo} alt="" className="animate-spin absolute top-1/2 left-1/2 z-50" width="100" height="100"/>
    </div>
  );
}
