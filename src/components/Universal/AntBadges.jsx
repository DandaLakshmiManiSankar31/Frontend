import { Badge } from 'antd';

export const WarnBadge = ({text}) => {
    return (
        <Badge count={text} color='#faad14'/>
    )
}

export const DangerBadge = ({text}) => {
    return (
        <Badge count={text} color='#f5222d'/>
    )
}

export const SuccessBadge = ({text}) => {
    return (
        <Badge count={text} color='#52c41a'/>
    )
}

export const AwaitedBadge = ({text}) => {
    return <Badge count={text} color='#8D8D8D'/>
}