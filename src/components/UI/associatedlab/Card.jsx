import React from 'react'

const Card = ({ data }) => {
    return (
        <div className='px-3 py-4 border-[1px] rounded-lg w-[520px]' style={{ borderColor: data.color }}>
            <div className='p-2 rounded-lg' style={{ backgroundColor: data.color }}>
                <p>{data.title}</p>
            </div>
            <div className="flex gap-8 items-center gray-text pt-6">
                <img src={data.image} alt="" />
                <div className='flex flex-grow'>
                    <div className="flex flex-col flex-grow">
                        {data.data.map(item => (
                            <p>{item.title} :</p>
                        ))}
                    </div>
                    <div className="flex flex-col flex-grow">
                        {data.data.map(item => (
                            <p>{item.value}</p>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Card