import Image from 'next/image'

// The user's picture, or the first letter of their name
const Avatar = ({ user, className = 'size-10' }) => user?.image ? (
    <Image src={user.image} alt="" className={`${className} rounded-full object-cover shrink-0`} width={100} height={100} />
) : (
    <span className={`${className} rounded-full bg-slate-200 text-slate-600 font-medium flex items-center justify-center shrink-0`}>
        {user?.name?.[0]?.toUpperCase() || '?'}
    </span>
)

export default Avatar
