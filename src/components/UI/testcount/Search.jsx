import React, { useState } from 'react'

const Search = ({ data, setFilteredData}) => {

    const [searchTerm, setSearchTerm] = useState("");
    const [sugesstions, setSugesstions] = useState([]);

    const handleSearch = (e) => {
        const term = e.target.value;
        setSearchTerm(term);
        if (term.trim() === "") {
            setSugesstions([])
        } else {
            const filtered = data.filter(item => {
                return item.testname.toLowerCase().includes(term.toLowerCase());
            });
            setSugesstions(filtered);
        }
    }

    return (
        <div>
            <div className='flex flex-col gap-2 mt-4'>
                <label htmlFor="" className='text-xs' style={{ color: '#adadad' }}>Search Test</label>
                <input type="text" placeholder='Search Test Here' className='px-4 py-2 focus:outline-none' style={{ border: '1px solid #ADADAD' }}
                    value={searchTerm}
                    onChange={handleSearch}
                />
            </div>
            {sugesstions.length !== 0 && (
                <ul style={{ background: "#fafafa" }} className='p-2 shadow-lg flex flex-col gap-1'>
                    {sugesstions?.map((item, index) => (
                        <li key={item.id} style={{ color: "#adadad" }} className='cursor-pointer p-2'
                            onClick={() => {setFilteredData([item]); setSugesstions([])}}
                        >{item.testname}</li>
                    ))}
                </ul>
            )}

        </div>
    )
}

export default Search