import Image from 'next/image'
import Canvas from './Canvas'

const loadRegister = async () => (await import('@/lib/spatial/register')).register()
const loadOffer = async () => (await import('@/lib/spatial/offer')).offer

const objects: Record<string, React.ComponentProps<typeof Canvas>['load']> = {
  'ee-institution': loadRegister,
  offerly: loadOffer,
  rings: async () => (await import('@/lib/spatial/products')).product(true),
  'two-connect': async () => (await import('@/lib/spatial/products')).product(false),
}
export default function IndexObject({ folder }: { folder: string }) {
  if (folder === 'head2toes')
    return (
      <span className="polish-trio" aria-hidden="true">
        {[1, 2, 0].map((i) => (
          <Image
            key={i}
            unoptimized
            src={'/assets/head2toes/shades/' + i + '-index.webp'}
            alt=""
            width={320}
            height={620}
            draggable={false}
          />
        ))}
      </span>
    )
  return (
    <>
      <Image
        unoptimized
        draggable={false}
        src={'/assets/' + folder + '/preview.webp'}
        alt=""
        className="still-screen object-print"
        width={560}
        height={500}
      />
      {folder in objects && <Canvas value={0} load={objects[folder]} still />}
    </>
  )
}
