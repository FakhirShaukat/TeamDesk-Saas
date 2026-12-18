import React from 'react'
import { assets } from '../assets/assets'

const LogoBar = () => {
    return (
        <div className='w-full p-4  '>
            <img className='w-[120px]' src={assets.logo} alt="Logo" />
        </div>
    )
}

export default LogoBar
