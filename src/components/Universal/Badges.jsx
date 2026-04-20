export const SuccessBadge = ({title}) => {
    return(
        <div className="border-[#40c889] border-[1px] text-center px-2 text-sm py-1 rounded-full text-[#40c889] max-w-44">
            {title}
        </div>
    )
}

export const DangerBadge = ({title}) => {
    return(
        <div className="border-[#ec4959] border-[1px] text-center px-2 py-1 text-sm rounded-full whitespace-nowrap text-[#ec4959] max-w-44">
            {title}
        </div>
    )
}

export const WarnBadge = ({title}) => {
    return(
        <div className="border-[#FFC007] border-[1px] text-center px-2 py-1 rounded-full text-[#FFC007] max-w-44">
            {title}
        </div>
    )
}

export const PendingBadge = ({title}) => {
    return (
        <div className="text-center text-primary border-primary px-2 py-1 border-[1px] rounded-full min-w-24 w-fit">
            {title}
        </div>
    )
}

export const AwaitedBadge = ({title}) => {
    return(
        <div className="border-[#8D8D8D] border-[1px] text-center px-2 py-1 rounded-full text-[#8D8D8D] min-w-24 w-fit">
            {title}
        </div>
    )
}