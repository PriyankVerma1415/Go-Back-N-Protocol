import React, { useEffect, useState } from 'react';
import { motion, useAnimation } from 'framer-motion';
import { useSimulationStore, type PacketData } from '../store/useSimulationStore';
import { RefreshCw, XCircle, CheckCircle } from 'lucide-react';
import clsx from 'clsx';

export const Packet: React.FC<{ packet: PacketData }> = ({ packet }) => {
  const { transmissionSpeed, handlePacketArrival, handleAckArrival, simulatePacketLoss, simulateAckLoss } = useSimulationStore();
  const controls = useAnimation();
  const [hasReachedDestination, setHasReachedDestination] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const startAnimation = async () => {
      // Data packets move left to right, ACKs move right to left
      const endX = packet.isAck ? '20vw' : '80vw';
      
      // Calculate remaining duration based on when it was sent
      const now = Date.now();
      const elapsed = now - packet.sentAt;
      const remainingTime = Math.max(0, transmissionSpeed - elapsed);

      if (packet.status === 'lost' || packet.status === 'ack-lost') {
        // If lost, stop animation where it is
        controls.stop();
        return;
      }

      if (packet.status === 'in-transit' || packet.status === 'ack-in-transit' || packet.status === 'retransmitted') {
        await controls.start({
          x: endX,
          transition: { duration: remainingTime / 1000, ease: 'linear' }
        });

        if (isMounted && !hasReachedDestination) {
            setHasReachedDestination(true);
            if (packet.isAck) {
                handleAckArrival(packet.id);
            } else {
                handlePacketArrival(packet.id, Date.now());
            }
        }
      }
    };

    startAnimation();
    return () => { isMounted = false; };
  }, [packet.status, transmissionSpeed, packet.sentAt, controls, hasReachedDestination, packet.id, packet.isAck, handlePacketArrival, handleAckArrival]);

  const handleClick = () => {
      if (packet.isAck && packet.status === 'ack-in-transit') {
          simulateAckLoss(packet.id);
      } else if (!packet.isAck && (packet.status === 'in-transit' || packet.status === 'retransmitted')) {
          simulatePacketLoss(packet.id);
      }
  };

  const getColors = () => {
      switch (packet.status) {
          case 'in-transit': return 'bg-accent-blue/90 border-accent-blue shadow-accent-blue/50 text-white';
          case 'delivered': 
          case 'ack-delivered': return 'bg-success-green/90 border-success-green shadow-success-green/50 text-white opacity-50';
          case 'waiting-ack': return 'bg-warning-yellow/90 border-warning-yellow shadow-warning-yellow/50 text-black opacity-70';
          case 'lost': 
          case 'ack-lost': return 'bg-error-red/90 border-error-red shadow-error-red/50 text-white drop-shadow-md';
          case 'retransmitted': return 'bg-retransmit-purple/90 border-retransmit-purple shadow-retransmit-purple/50 text-white';
          case 'ack-in-transit': return 'bg-warning-yellow/90 border-warning-yellow shadow-warning-yellow/50 text-black';
          default: return 'bg-slate-600 border-slate-500 text-white';
      }
  };

  const laneClass = packet.isAck ? "top-[calc(50%+40px)]" : "top-[calc(50%-40px)]";

  return (
    <motion.div
      initial={{ x: packet.isAck ? '80vw' : '20vw', y: '-50%' }}
      animate={controls}
      onClick={handleClick}
      className={clsx(
        "absolute w-12 h-14 rounded-md border flex flex-col items-center justify-center shadow-lg cursor-pointer transition-colors z-20 pointer-events-auto",
        laneClass,
        getColors(),
        (packet.status === 'lost' || packet.status === 'ack-lost') ? "scale-110 rotate-12" : "hover:scale-110 hover:-translate-y-1 transition-transform"
      )}
      style={{ translateX: '-50%' }}
      title={`Packet ${packet.seq} (${packet.status}) - Click to drop`}
    >
      <span className="text-[10px] font-bold uppercase opacity-80">{packet.isAck ? 'ACK' : 'PKT'}</span>
      <span className="text-lg font-mono font-black">{packet.seq}</span>
      
      {/* Status Icons */}
      <div className="absolute -top-2 -right-2 bg-dark-bg rounded-full p-[2px]">
          {packet.status === 'lost' || packet.status === 'ack-lost' ? <XCircle size={12} className="text-error-red" /> : null}
          {packet.status === 'delivered' || packet.status === 'ack-delivered' ? <CheckCircle size={12} className="text-success-green" /> : null}
          {packet.status === 'retransmitted' ? <RefreshCw size={12} className="text-retransmit-purple" /> : null}
      </div>
    </motion.div>
  );
};
