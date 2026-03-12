import Link from 'next/link'
import React from 'react'

const buttons = [
    { text: 'Start', color: 'bg-blue-500' , link: "/gameRoom"},  // 0
    { text: 'Reset', color: 'bg-green-500' , link: "/"},    // 1
]

const HomePage = () => {

  return (
    <div className='bg-red-400 h-screen w-screen flex justify-center items-center gap-5'>
        {
            buttons.map((button, index) => (
                <Link href={button.link}><button key={index} className={`${button.color} font-bold text-white px-6 py-3 rounded-md`} >{button.text}</button></Link>))
        }
    </div>
  )
}

export default HomePage
