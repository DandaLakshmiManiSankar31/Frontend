import Button from "./Button";

export const MaintenanceBreak = () => {
    return (
        <article className="flex flex-col justify-center h-[100vh]">
            <div className="flex justify-center items-center gap-8 text-[#2E4450] mx-64">
                <img src="/maintenancebreak.svg" alt="" className="w-96" />
                <div className="flex flex-col gap-3">
                    <p className="font-bold text-2xl uppercase">Maintenance Break</p>
                    <p className="text-lg">We're doing a quick system tune-up to improve your experience.We'll be back soon, better and faster.Thanks for your patience!</p>
                    <Button title="Try Again" onClick={() => window.location.reload()} isWfit={true} />
                </div>
                
            </div>
        </article>
    );
};